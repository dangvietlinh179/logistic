import { Hono } from 'hono';
import { z } from 'zod';
import { DEFAULT_CRITERIA_GROUPS } from '../../shared/constants';
import type { EvaluationDepth, KraljicClass } from '../../shared/types';
import { writeAuditLog } from '../lib/audit';
import { generateUuid } from '../lib/crypto';
import { requireAuth, requireRoles, type AppEnv } from '../middleware/auth';

const workflowRoutes = new Hono<AppEnv>();

const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EVIDENCE_MIME = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/octet-stream'
]);
const ALLOWED_EVIDENCE_EXT = /\.(pdf|jpe?g|png|xlsx)$/i;

function depthForKraljic(kraljic: KraljicClass): EvaluationDepth {
  if (kraljic === 'STRATEGIC') return 'FULL_ONSITE_AUDIT';
  if (kraljic === 'LEVERAGE') return 'STANDARD_DESK_AUDIT';
  return 'LIGHTWEIGHT_CHECK';
}

workflowRoutes.get('/suppliers', requireAuth, async (c) => {
  const user = c.get('user')!;
  if (user.role === 'SUPPLIER' && user.supplier_id) {
    const { results } = await c.env.DB.prepare('SELECT * FROM suppliers WHERE id = ?')
      .bind(user.supplier_id)
      .all();
    return c.json({ suppliers: results });
  }
  const { results } = await c.env.DB.prepare('SELECT * FROM suppliers ORDER BY created_at DESC').all();
  return c.json({ suppliers: results });
});

const createSupplierSchema = z.object({
  supplier_code: z.string().min(2).max(40),
  name: z.string().min(2).max(160),
  tax_code: z.string().optional(),
  industry: z.string().min(2).max(120),
  item_category: z.string().min(2).max(160),
  kraljic_class: z.enum(['STRATEGIC', 'LEVERAGE', 'ROUTINE']).default('STRATEGIC'),
  contact_name: z.string().optional(),
  contact_email: z.string().email().optional().or(z.literal('')),
  contact_phone: z.string().optional(),
  address: z.string().optional()
});

workflowRoutes.post(
  '/suppliers',
  requireRoles('HEAD_PURCHASING', 'PURCHASING_LEGAL', 'LECTURER_ADMIN'),
  async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = createSupplierSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu Nhà cung cấp không hợp lệ.', details: parsed.error.flatten() }, 400);
    }
    const id = generateUuid();
    const d = parsed.data;
    try {
      await c.env.DB.prepare(
        `INSERT INTO suppliers (id, supplier_code, name, tax_code, industry, item_category, kraljic_class, contact_name, contact_email, contact_phone, address)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          id,
          d.supplier_code.trim().toUpperCase(),
          d.name.trim(),
          d.tax_code ?? null,
          d.industry,
          d.item_category,
          d.kraljic_class,
          d.contact_name ?? null,
          d.contact_email || null,
          d.contact_phone ?? null,
          d.address ?? null
        )
        .run();
    } catch {
      return c.json({ error: 'ERR_DUPLICATE', message: 'Mã nhà cung cấp đã tồn tại.' }, 409);
    }

    await writeAuditLog(c.env.DB, {
      actor: c.get('user'),
      action: 'SUPPLIER_CREATED',
      entityType: 'suppliers',
      entityId: id,
      payloadDiff: { supplier_code: d.supplier_code, name: d.name }
    });

    const created = await c.env.DB.prepare('SELECT * FROM suppliers WHERE id = ?').bind(id).first();
    return c.json({ supplier: created }, 201);
  }
);

workflowRoutes.get('/templates', async (c) => {
  const { results: templates } = await c.env.DB.prepare(
    'SELECT * FROM criteria_templates ORDER BY is_system_preset DESC, created_at ASC'
  ).all();
  return c.json({ templates });
});

workflowRoutes.get('/templates/:id', async (c) => {
  const id = c.req.param('id');
  const template = await c.env.DB.prepare('SELECT * FROM criteria_templates WHERE id = ? OR code = ?')
    .bind(id, id)
    .first();
  if (!template) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy mẫu tiêu chí.' }, 404);

  const tplId = (template as { id: string }).id;
  const { results: groups } = await c.env.DB.prepare(
    'SELECT * FROM criteria_groups WHERE template_id = ? ORDER BY display_order ASC'
  )
    .bind(tplId)
    .all();
  const { results: subCriteria } = await c.env.DB.prepare(
    `SELECT sc.*, cg.code AS group_code, cg.name_en AS group_name_en, cg.name_vi AS group_name_vi
     FROM sub_criteria sc JOIN criteria_groups cg ON sc.group_id = cg.id
     WHERE sc.template_id = ? ORDER BY sc.display_order ASC`
  )
    .bind(tplId)
    .all();

  return c.json({ template, groups, sub_criteria: subCriteria });
});

const createTemplateSchema = z.object({
  code: z.string().min(3).max(50),
  name_vi: z.string().min(3).max(160),
  name_en: z.string().min(3).max(160),
  industry: z.string().min(2).max(120),
  description_vi: z.string().optional(),
  sub_criteria: z
    .array(
      z.object({
        code: z.string().min(2),
        template_code: z.string().min(2),
        group_code: z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6']),
        name_vi: z.string().min(2),
        name_en: z.string().min(2),
        default_points: z.number().positive(),
        data_source_vi: z.string().default('Hồ sơ nội bộ'),
        data_source_en: z.string().default('Internal records')
      })
    )
    .min(6)
});

workflowRoutes.post(
  '/templates',
  requireRoles('HEAD_PURCHASING', 'PURCHASING_LEGAL', 'LECTURER_ADMIN'),
  async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = createTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu Template không hợp lệ.', details: parsed.error.flatten() }, 400);
    }

    const totalPts = parsed.data.sub_criteria.reduce((acc, s) => acc + s.default_points, 0);
    if (Math.abs(totalPts - 100) > 1e-4) {
      return c.json(
        { error: 'ERR_POINTS_SUM', message: `BR-05: Tổng điểm tối đa của toàn bộ tiêu chí bắt buộc bằng 100 (hiện tại = ${totalPts}).` },
        422
      );
    }

    const groupPts: Record<string, number> = {};
    for (const sc of parsed.data.sub_criteria) {
      groupPts[sc.group_code] = (groupPts[sc.group_code] ?? 0) + sc.default_points;
    }

    const tplId = generateUuid();
    const user = c.get('user')!;
    await c.env.DB.prepare(
      `INSERT INTO criteria_templates (id, code, name_vi, name_en, industry, description_vi, is_system_preset, created_by)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
    )
      .bind(
        tplId,
        parsed.data.code.toUpperCase().replace(/[^A-Z0-9_]/g, '_'),
        parsed.data.name_vi,
        parsed.data.name_en,
        parsed.data.industry,
        parsed.data.description_vi ?? '',
        user.id
      )
      .run();

    const groupIdMap: Record<string, string> = {};
    for (let idx = 0; idx < DEFAULT_CRITERIA_GROUPS.length; idx++) {
      const g = DEFAULT_CRITERIA_GROUPS[idx];
      const gId = generateUuid();
      groupIdMap[g.code] = gId;
      const gWeight = (groupPts[g.code] ?? 0) / 100;
      await c.env.DB.prepare(
        `INSERT INTO criteria_groups (id, template_id, code, name_en, name_vi, proposed_weight, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(gId, tplId, g.code, g.name, g.name_vi, gWeight, idx + 1)
        .run();
    }

    const defaultRubric = JSON.stringify({
      5: 'Xuất sắc',
      4: 'Tốt / Đạt yêu cầu',
      3: 'Trung bình (cần cải thiện)',
      2: 'Yếu',
      1: 'Kém'
    });

    for (let idx = 0; idx < parsed.data.sub_criteria.length; idx++) {
      const sc = parsed.data.sub_criteria[idx];
      const gTotal = groupPts[sc.group_code] || 1;
      await c.env.DB.prepare(
        `INSERT INTO sub_criteria (id, template_id, group_id, code, template_code, name_vi, name_en, default_points, local_weight, data_source_vi, data_source_en, rubric_json, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          generateUuid(),
          tplId,
          groupIdMap[sc.group_code],
          sc.code,
          sc.template_code,
          sc.name_vi,
          sc.name_en,
          sc.default_points,
          sc.default_points / gTotal,
          sc.data_source_vi,
          sc.data_source_en,
          defaultRubric,
          idx + 1
        )
        .run();
    }

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'TEMPLATE_CREATED',
      entityType: 'criteria_templates',
      entityId: tplId,
      payloadDiff: { code: parsed.data.code, industry: parsed.data.industry }
    });

    return c.json({ id: tplId, code: parsed.data.code }, 201);
  }
);

workflowRoutes.get('/cycles', requireAuth, async (c) => {
  const user = c.get('user')!;
  const isSandboxFilter = c.req.query('sandbox');
  const whereClause =
    user.role === 'STUDENT_SANDBOX'
      ? 'WHERE ec.is_sandbox = 1'
      : isSandboxFilter === 'true'
        ? 'WHERE ec.is_sandbox = 1'
        : isSandboxFilter === 'false'
          ? 'WHERE ec.is_sandbox = 0'
          : '';

  const { results } = await c.env.DB.prepare(
    `SELECT ec.*, ct.name_vi AS template_name_vi, ct.code AS template_code,
            (SELECT COUNT(*) FROM committee_members cm WHERE cm.cycle_id = ec.id) AS committee_count,
            (SELECT COUNT(*) FROM supplier_evaluations se WHERE se.cycle_id = ec.id) AS suppliers_count
     FROM evaluation_cycles ec
     JOIN criteria_templates ct ON ec.template_id = ct.id
     ${whereClause}
     ORDER BY ec.created_at DESC`
  ).all();

  return c.json({ cycles: results });
});

const createCycleSchema = z.object({
  name: z.string().min(3).max(180),
  eval_type: z.enum(['FIRST_TIME', 'PERIODIC', 'SANDBOX']).default('FIRST_TIME'),
  item_category: z.string().min(2).max(160),
  kraljic_class: z.enum(['STRATEGIC', 'LEVERAGE', 'ROUTINE']),
  template_id: z.string().min(2),
  is_sandbox: z.boolean().optional(),
  supplier_ids: z.array(z.string()).optional()
});

workflowRoutes.post(
  '/cycles',
  requireRoles('HEAD_PURCHASING', 'PURCHASING_LEGAL', 'LECTURER_ADMIN', 'STUDENT_SANDBOX'),
  async (c) => {
    const user = c.get('user')!;
    const body = await c.req.json().catch(() => null);
    const parsed = createCycleSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu kỳ đánh giá không hợp lệ.', details: parsed.error.flatten() }, 400);
    }

    const d = parsed.data;
    const isSandbox = user.role === 'STUDENT_SANDBOX' ? true : Boolean(d.is_sandbox || d.eval_type === 'SANDBOX');
    if (user.role === 'STUDENT_SANDBOX' && !isSandbox) {
      return c.json({ error: 'ERR_SANDBOX_ONLY', message: 'BR-13: Sinh viên chỉ được tạo kỳ đánh giá trong Sandbox.' }, 403);
    }

    const tpl = await c.env.DB.prepare('SELECT id FROM criteria_templates WHERE id = ? OR code = ?')
      .bind(d.template_id, d.template_id)
      .first<{ id: string }>();
    if (!tpl) {
      return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy mẫu tiêu chí.' }, 404);
    }

    const cycleId = generateUuid();
    const depth = depthForKraljic(d.kraljic_class);
    await c.env.DB.prepare(
      `INSERT INTO evaluation_cycles (id, name, eval_type, item_category, kraljic_class, evaluation_depth, template_id, status, is_sandbox, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'STEP1_CLASSIFIED', ?, ?)`
    )
      .bind(cycleId, d.name, isSandbox ? 'SANDBOX' : d.eval_type, d.item_category, d.kraljic_class, depth, tpl.id, isSandbox ? 1 : 0, user.id)
      .run();

    const wCfgId = generateUuid();
    await c.env.DB.prepare(
      `INSERT INTO weight_configurations (id, cycle_id, weight_source_mode, active_group_weights_json, updated_by)
       VALUES (?, ?, 1, '{"C1":0.3,"C2":0.2,"C3":0.2,"C4":0.1,"C5":0.1,"C6":0.1}', ?)`
    )
      .bind(wCfgId, cycleId, user.id)
      .run();

    const { results: subRows } = await c.env.DB.prepare(
      `SELECT sc.code, cg.code AS group_code, sc.local_weight, sc.default_points
       FROM sub_criteria sc JOIN criteria_groups cg ON sc.group_id = cg.id
       WHERE sc.template_id = ?`
    )
      .bind(tpl.id)
      .all<{ code: string; group_code: string; local_weight: number; default_points: number }>();

    for (const sr of subRows) {
      await c.env.DB.prepare(
        `INSERT INTO sub_criteria_weights (id, weight_config_id, sub_criterion_code, group_code, local_weight, global_weight, global_points, diff_from_proposed)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`
      )
        .bind(generateUuid(), wCfgId, sr.code, sr.group_code, sr.local_weight, sr.default_points / 100, sr.default_points)
        .run();
    }

    if (d.supplier_ids && d.supplier_ids.length > 0) {
      for (const supId of d.supplier_ids) {
        await c.env.DB.prepare(
          `INSERT OR IGNORE INTO supplier_evaluations (id, cycle_id, supplier_id) VALUES (?, ?, ?)`
        )
          .bind(generateUuid(), cycleId, supId)
          .run();
      }
    }

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'CYCLE_CREATED',
      entityType: 'evaluation_cycles',
      entityId: cycleId,
      payloadDiff: { name: d.name, kraljic_class: d.kraljic_class, evaluation_depth: depth, is_sandbox: isSandbox }
    });

    const cycle = await c.env.DB.prepare('SELECT * FROM evaluation_cycles WHERE id = ?').bind(cycleId).first();
    return c.json({ cycle, evaluation_depth: depth }, 201);
  }
);

workflowRoutes.get('/cycles/:id', requireAuth, async (c) => {
  const cycleId = c.req.param('id');
  const user = c.get('user')!;
  const cycle = await c.env.DB.prepare(
    `SELECT ec.*, ct.name_vi AS template_name_vi, ct.code AS template_code
     FROM evaluation_cycles ec JOIN criteria_templates ct ON ec.template_id = ct.id
     WHERE ec.id = ?`
  )
    .bind(cycleId)
    .first<{ id: string; is_sandbox: number; template_id: string }>();

  if (!cycle) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy kỳ đánh giá.' }, 404);
  if (user.role === 'STUDENT_SANDBOX' && !cycle.is_sandbox) {
    return c.json({ error: 'ERR_FORBIDDEN_SANDBOX', message: 'BR-13: Sinh viên không được truy cập kỳ đánh giá doanh nghiệp.' }, 403);
  }

  const [{ results: committee }, { results: evaluations }, ahpSession, weightConfig, { results: subCriteria }] =
    await Promise.all([
      c.env.DB.prepare(
        `SELECT cm.*, u.full_name, u.email, r.code AS role
         FROM committee_members cm
         JOIN users u ON cm.user_id = u.id
         JOIN roles r ON u.role_id = r.id
         WHERE cm.cycle_id = ? ORDER BY cm.is_chair DESC, u.full_name ASC`
      )
        .bind(cycleId)
        .all(),
      c.env.DB.prepare(
        `SELECT se.*, s.supplier_code, s.name AS supplier_name, s.industry, s.kraljic_class AS supplier_kraljic,
                ms.cond1_valid_license, ms.cond2_no_violations_3y, ms.cond3_industry_standards, ms.cond4_nda_coc,
                ms.overall_pass, ms.fail_reason, ms.screened_at,
                sc.id AS scorecard_id, sc.total_score, sc.grade, sc.status AS scorecard_status, sc.evaluator_id,
                (SELECT COUNT(*) FROM supplier_evidences ev WHERE ev.supplier_eval_id = se.id) AS evidence_count,
                (SELECT COUNT(*) FROM supplier_evidences ev WHERE ev.supplier_eval_id = se.id AND ev.evidence_type = 'ON_SITE_AUDIT') AS onsite_audit_count
         FROM supplier_evaluations se
         JOIN suppliers s ON se.supplier_id = s.id
         LEFT JOIN mandatory_screenings ms ON ms.supplier_eval_id = se.id
         LEFT JOIN scorecards sc ON sc.supplier_eval_id = se.id
         WHERE se.cycle_id = ? ORDER BY se.created_at ASC`
      )
        .bind(cycleId)
        .all(),
      c.env.DB.prepare(
        `SELECT * FROM ahp_sessions WHERE cycle_id = ? AND scope = 'PRODUCTION' ORDER BY created_at DESC LIMIT 1`
      )
        .bind(cycleId)
        .first(),
      c.env.DB.prepare('SELECT * FROM weight_configurations WHERE cycle_id = ?').bind(cycleId).first<{ id: string }>(),
      c.env.DB.prepare(
        `SELECT sc.*, cg.code AS group_code, cg.name_en AS group_name_en, cg.name_vi AS group_name_vi
         FROM sub_criteria sc JOIN criteria_groups cg ON sc.group_id = cg.id
         WHERE sc.template_id = ? ORDER BY sc.display_order ASC`
      )
        .bind(cycle.template_id)
        .all()
    ]);

  let subWeights: unknown[] = [];
  if (weightConfig) {
    const res = await c.env.DB.prepare('SELECT * FROM sub_criteria_weights WHERE weight_config_id = ?')
      .bind(weightConfig.id)
      .all();
    subWeights = res.results;
  }

  return c.json({
    cycle,
    committee,
    is_valid_quorum: committee.length >= 3,
    evaluations,
    ahp_session: ahpSession,
    weight_configuration: weightConfig,
    sub_criteria_weights: subWeights,
    template_sub_criteria: subCriteria
  });
});

workflowRoutes.patch(
  '/cycles/:cycleId/classify',
  requireRoles('HEAD_PURCHASING', 'PURCHASING_LEGAL', 'LECTURER_ADMIN'),
  async (c) => {
    const cycleId = c.req.param('cycleId');
    const body = await c.req
      .json<{ kraljic_class?: KraljicClass; item_category?: string }>()
      .catch(() => ({} as { kraljic_class?: KraljicClass; item_category?: string }));
    if (!body.kraljic_class || !['STRATEGIC', 'LEVERAGE', 'ROUTINE'].includes(body.kraljic_class)) {
      return c.json({ error: 'ERR_VALIDATION', message: 'kraljic_class phải là STRATEGIC, LEVERAGE hoặc ROUTINE.' }, 400);
    }
    const depth = depthForKraljic(body.kraljic_class);
    await c.env.DB.prepare(
      `UPDATE evaluation_cycles SET kraljic_class = ?, evaluation_depth = ?, item_category = COALESCE(?, item_category) WHERE id = ?`
    )
      .bind(body.kraljic_class, depth, body.item_category ?? null, cycleId)
      .run();

    return c.json({ ok: true, kraljic_class: body.kraljic_class, evaluation_depth: depth });
  }
);

const committeeSchema = z.object({
  members: z.array(
    z.object({
      user_id: z.string().min(2),
      department: z.string().min(2),
      is_chair: z.boolean().optional()
    })
  )
});

workflowRoutes.put(
  '/cycles/:cycleId/committee',
  requireRoles('HEAD_PURCHASING', 'LECTURER_ADMIN'),
  async (c) => {
    const cycleId = c.req.param('cycleId');
    const body = await c.req.json().catch(() => null);
    const parsed = committeeSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Danh sách thành viên Hội đồng không hợp lệ.' }, 400);
    }

    const uniqueUserIds = new Set(parsed.data.members.map((m) => m.user_id));
    if (uniqueUserIds.size < 3) {
      return c.json(
        {
          error: 'ERR_COMMITTEE_QUORUM',
          message: 'Hội đồng phải có tối thiểu 3 thành viên (BR-02). Hiện mới chọn ' + uniqueUserIds.size + ' thành viên.'
        },
        422
      );
    }

    const uniqueDepts = new Set(parsed.data.members.map((m) => m.department));
    await c.env.DB.prepare('DELETE FROM committee_members WHERE cycle_id = ?').bind(cycleId).run();

    for (let i = 0; i < parsed.data.members.length; i++) {
      const m = parsed.data.members[i];
      await c.env.DB.prepare(
        `INSERT INTO committee_members (id, cycle_id, user_id, department, is_chair) VALUES (?, ?, ?, ?, ?)`
      )
        .bind(generateUuid(), cycleId, m.user_id, m.department, m.is_chair || i === 0 ? 1 : 0)
        .run();
    }

    await c.env.DB.prepare(
      `UPDATE evaluation_cycles SET status = CASE WHEN status IN ('DRAFT','STEP1_CLASSIFIED') THEN 'STEP2_COMMITTEE' ELSE status END WHERE id = ?`
    )
      .bind(cycleId)
      .run();

    await writeAuditLog(c.env.DB, {
      actor: c.get('user'),
      action: 'COMMITTEE_FORMED',
      entityType: 'evaluation_cycles',
      entityId: cycleId,
      payloadDiff: { member_count: uniqueUserIds.size, department_count: uniqueDepts.size }
    });

    return c.json({
      ok: true,
      is_valid_quorum: true,
      member_count: uniqueUserIds.size,
      department_count: uniqueDepts.size,
      advisory: uniqueDepts.size < 2 ? 'Khuyến nghị Hội đồng nên gồm tối thiểu 2 phòng ban khác nhau.' : null
    });
  }
);

workflowRoutes.post(
  '/cycles/:cycleId/evaluations',
  requireRoles('HEAD_PURCHASING', 'PURCHASING_LEGAL', 'LECTURER_ADMIN'),
  async (c) => {
    const cycleId = c.req.param('cycleId');
    const body = await c.req.json<{ supplier_id?: string }>().catch(() => ({} as { supplier_id?: string }));
    if (!body.supplier_id) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Thiếu supplier_id.' }, 400);
    }
    const evalId = generateUuid();
    try {
      await c.env.DB.prepare('INSERT INTO supplier_evaluations (id, cycle_id, supplier_id) VALUES (?, ?, ?)')
        .bind(evalId, cycleId, body.supplier_id)
        .run();
    } catch {
      return c.json({ error: 'ERR_DUPLICATE', message: 'Nhà cung cấp này đã có trong kỳ đánh giá.' }, 409);
    }
    return c.json({ id: evalId, cycle_id: cycleId, supplier_id: body.supplier_id, screening_status: 'PENDING' }, 201);
  }
);

const screeningSchema = z.object({
  cond1_valid_license: z.boolean(),
  cond2_no_violations_3y: z.boolean(),
  cond3_industry_standards: z.boolean(),
  cond4_nda_coc: z.boolean(),
  fail_reason: z.string().optional()
});

workflowRoutes.put(
  '/evaluations/:evalId/screening',
  requireRoles('PURCHASING_LEGAL', 'HEAD_PURCHASING', 'LECTURER_ADMIN'),
  async (c) => {
    const evalId = c.req.param('evalId');
    const body = await c.req.json().catch(() => null);
    const parsed = screeningSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Thiếu 4 điều kiện sàng lọc Pass/Fail.' }, 400);
    }

    const evalRow = await c.env.DB.prepare('SELECT id, cycle_id, supplier_id FROM supplier_evaluations WHERE id = ?')
      .bind(evalId)
      .first<{ id: string; cycle_id: string; supplier_id: string }>();
    if (!evalRow) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy hồ sơ đánh giá NCC.' }, 404);

    const d = parsed.data;
    const overallPass =
      d.cond1_valid_license && d.cond2_no_violations_3y && d.cond3_industry_standards && d.cond4_nda_coc;

    if (!overallPass && (!d.fail_reason || d.fail_reason.trim().length < 5)) {
      return c.json(
        { error: 'ERR_FAIL_REASON_REQUIRED', message: 'Khi có điều kiện Fail, bắt buộc nhập lý do loại tối thiểu 5 ký tự.' },
        400
      );
    }

    const status = overallPass ? 'PASSED' : 'FAILED_EXCLUDED';
    const user = c.get('user')!;
    const now = new Date().toISOString();

    await c.env.DB.prepare(
      `INSERT INTO mandatory_screenings (id, supplier_eval_id, cond1_valid_license, cond2_no_violations_3y, cond3_industry_standards, cond4_nda_coc, overall_pass, fail_reason, screened_by, screened_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(supplier_eval_id) DO UPDATE SET
         cond1_valid_license = excluded.cond1_valid_license,
         cond2_no_violations_3y = excluded.cond2_no_violations_3y,
         cond3_industry_standards = excluded.cond3_industry_standards,
         cond4_nda_coc = excluded.cond4_nda_coc,
         overall_pass = excluded.overall_pass,
         fail_reason = excluded.fail_reason,
         screened_by = excluded.screened_by,
         screened_at = excluded.screened_at`
    )
      .bind(
        generateUuid(),
        evalId,
        d.cond1_valid_license ? 1 : 0,
        d.cond2_no_violations_3y ? 1 : 0,
        d.cond3_industry_standards ? 1 : 0,
        d.cond4_nda_coc ? 1 : 0,
        overallPass ? 1 : 0,
        overallPass ? null : d.fail_reason?.trim() ?? null,
        user.id,
        now
      )
      .run();

    await c.env.DB.prepare('UPDATE supplier_evaluations SET screening_status = ? WHERE id = ?')
      .bind(status, evalId)
      .run();

    if (!overallPass) {
      await c.env.DB.prepare("UPDATE suppliers SET status = 'DISQUALIFIED' WHERE id = ? AND status = 'PROSPECT'")
        .bind(evalRow.supplier_id)
        .run();
    }

    await c.env.DB.prepare(
      `UPDATE evaluation_cycles SET status = CASE WHEN status IN ('DRAFT','STEP1_CLASSIFIED','STEP2_COMMITTEE') THEN 'STEP3_SCREENING' ELSE status END WHERE id = ?`
    )
      .bind(evalRow.cycle_id)
      .run();

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: overallPass ? 'SCREENING_PASSED' : 'SCREENING_FAILED',
      entityType: 'supplier_evaluations',
      entityId: evalId,
      payloadDiff: { overall_pass: overallPass, fail_reason: d.fail_reason ?? null }
    });

    return c.json({
      supplier_eval_id: evalId,
      overall_pass: overallPass,
      screening_status: status,
      step6_unlocked: overallPass
    });
  }
);

workflowRoutes.get('/evaluations/:evalId/evidences', requireAuth, async (c) => {
  const evalId = c.req.param('evalId');
  const { results } = await c.env.DB.prepare(
    `SELECT ev.*, u.full_name AS uploader_name
     FROM supplier_evidences ev JOIN users u ON ev.uploaded_by = u.id
     WHERE ev.supplier_eval_id = ? ORDER BY ev.uploaded_at DESC`
  )
    .bind(evalId)
    .all();
  return c.json({ evidences: results });
});

workflowRoutes.post(
  '/evaluations/:evalId/evidences',
  requireRoles('PURCHASING_LEGAL', 'HEAD_PURCHASING', 'COMMITTEE_MEMBER', 'LECTURER_ADMIN', 'SUPPLIER'),
  async (c) => {
    const evalId = c.req.param('evalId');
    const evalRow = await c.env.DB.prepare(
      `SELECT se.id, se.cycle_id, se.supplier_id, ec.kraljic_class
       FROM supplier_evaluations se JOIN evaluation_cycles ec ON se.cycle_id = ec.id
       WHERE se.id = ?`
    )
      .bind(evalId)
      .first<{ id: string; cycle_id: string; supplier_id: string; kraljic_class: string }>();

    if (!evalRow) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy hồ sơ đánh giá.' }, 404);

    const formData = await c.req.formData().catch(() => null);
    if (!formData) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Yêu cầu multipart/form-data với tệp minh chứng.' }, 400);
    }

    const file = formData.get('file');
    const evidenceType = String(formData.get('evidence_type') || 'DOCUMENT');
    const title = String(formData.get('title') || '').trim();
    const note = String(formData.get('note') || '').trim();

    if (!(file instanceof File)) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Thiếu tệp tải lên (field "file").' }, 400);
    }
    if (!ALLOWED_EVIDENCE_EXT.test(file.name) || (!ALLOWED_EVIDENCE_MIME.has(file.type) && file.type !== '')) {
      return c.json(
        { error: 'ERR_FILE_TYPE', message: 'Chỉ chấp nhận định dạng tệp .pdf, .jpg, .jpeg, .png, .xlsx (NFR-05).' },
        400
      );
    }
    if (file.size > MAX_EVIDENCE_BYTES) {
      return c.json({ error: 'ERR_FILE_TOO_LARGE', message: 'Dung lượng tệp vượt quá giới hạn 10 MB (NFR-05).' }, 413);
    }
    if (!['DOCUMENT', 'SAMPLE_TEST', 'ON_SITE_AUDIT', 'FINANCIAL_STMT', 'QA_RECORD'].includes(evidenceType)) {
      return c.json({ error: 'ERR_VALIDATION', message: 'evidence_type không hợp lệ.' }, 400);
    }

    const id = generateUuid();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const r2Key = `evidences/${evalRow.cycle_id}/${evalId}/${id}_${safeName}`;
    const bytes = await file.arrayBuffer();

    await c.env.EVIDENCES_BUCKET.put(r2Key, bytes, {
      httpMetadata: { contentType: file.type || 'application/octet-stream' },
      customMetadata: { evalId, uploadedBy: c.get('user')!.id }
    });

    await c.env.DB.prepare(
      `INSERT INTO supplier_evidences (id, supplier_eval_id, evidence_type, title, file_name, file_size_bytes, mime_type, r2_key, note, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        evalId,
        evidenceType,
        title || file.name,
        file.name,
        file.size,
        file.type || 'application/octet-stream',
        r2Key,
        note || null,
        c.get('user')!.id
      )
      .run();

    if (evidenceType === 'ON_SITE_AUDIT') {
      await c.env.DB.prepare('UPDATE supplier_evaluations SET onsite_audit_done = 1, evidence_complete = 1 WHERE id = ?')
        .bind(evalId)
        .run();
    } else {
      await c.env.DB.prepare('UPDATE supplier_evaluations SET evidence_complete = 1 WHERE id = ?')
        .bind(evalId)
        .run();
    }

    await writeAuditLog(c.env.DB, {
      actor: c.get('user'),
      action: 'EVIDENCE_UPLOADED',
      entityType: 'supplier_evidences',
      entityId: id,
      payloadDiff: { eval_id: evalId, evidence_type: evidenceType, file_name: file.name, bytes: file.size }
    });

    return c.json({ id, r2_key: r2Key, file_name: file.name, evidence_type: evidenceType }, 201);
  }
);

workflowRoutes.get('/evidences/:id/download', requireAuth, async (c) => {
  const id = c.req.param('id');
  const row = await c.env.DB.prepare('SELECT file_name, mime_type, r2_key FROM supplier_evidences WHERE id = ?')
    .bind(id)
    .first<{ file_name: string; mime_type: string; r2_key: string }>();

  if (!row) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy tệp minh chứng.' }, 404);
  const obj = await c.env.EVIDENCES_BUCKET.get(row.r2_key);
  if (!obj) return c.json({ error: 'ERR_R2_MISSING', message: 'Tệp không tồn tại trên Cloudflare R2.' }, 404);

  return new Response(obj.body, {
    headers: {
      'Content-Type': row.mime_type,
      'Content-Disposition': `attachment; filename="${row.file_name}"`
    }
  });
});

export default workflowRoutes;
