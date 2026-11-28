import { Hono } from 'hono';
import { z } from 'zod';
import { verifyAuditChain, writeAuditLog } from '../lib/audit';
import { generateUuid, sha256Hex } from '../lib/crypto';
import { requireAuth, requireRoles, type AppEnv } from '../middleware/auth';

const govRoutes = new Hono<AppEnv>();

function addMonthsIsoDate(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

govRoutes.get('/dashboard', requireAuth, async (c) => {
  const [
    { results: avl },
    { results: cycles },
    { results: pendingScorecards },
    { results: openCapas },
    { results: recentAlerts },
    { results: slaBreaches }
  ] = await Promise.all([
    c.env.DB.prepare(
      `SELECT avl.*, s.supplier_code, s.name AS supplier_name, s.industry, s.kraljic_class
       FROM approved_vendor_list avl JOIN suppliers s ON avl.supplier_id = s.id
       ORDER BY avl.latest_score DESC`
    ).all<{ current_grade: string; avl_status: string; next_review_date: string | null }>(),
    c.env.DB.prepare('SELECT id, name, status, kraljic_class, evaluation_depth, is_sandbox, created_at FROM evaluation_cycles WHERE is_sandbox = 0 ORDER BY created_at DESC').all(),
    c.env.DB.prepare(
      `SELECT sc.id, sc.total_score, sc.grade, sc.status, s.name AS supplier_name, ec.name AS cycle_name, se.id AS supplier_eval_id
       FROM scorecards sc
       JOIN supplier_evaluations se ON sc.supplier_eval_id = se.id
       JOIN suppliers s ON se.supplier_id = s.id
       JOIN evaluation_cycles ec ON se.cycle_id = ec.id
       WHERE ec.is_sandbox = 0 AND sc.status IN ('SUBMITTED', 'L1_SIGNED', 'L2_SIGNED')
       ORDER BY sc.updated_at DESC`
    ).all(),
    c.env.DB.prepare(
      `SELECT cp.*, s.name AS supplier_name, s.supplier_code
       FROM capa_plans cp JOIN suppliers s ON cp.supplier_id = s.id
       WHERE cp.status != 'VERIFIED_CLOSED' ORDER BY cp.due_date ASC`
    ).all(),
    c.env.DB.prepare('SELECT * FROM in_app_notifications ORDER BY created_at DESC LIMIT 12').all(),
    c.env.DB.prepare(
      `SELECT ml.*, s.name AS supplier_name
       FROM monitoring_logs ml JOIN suppliers s ON ml.supplier_id = s.id
       WHERE ml.sla_alert = 1 ORDER BY ml.monitor_month DESC LIMIT 10`
    ).all()
  ]);

  const gradeCounts = { A: 0, B: 0, C: 0, D: 0 };
  let dueSoon30d = 0;
  const in30Days = Date.now() + 30 * 24 * 3600 * 1000;

  for (const row of avl) {
    if (row.current_grade in gradeCounts) {
      gradeCounts[row.current_grade as keyof typeof gradeCounts]++;
    }
    if (row.next_review_date && new Date(row.next_review_date).getTime() <= in30Days) {
      dueSoon30d++;
    }
  }

  return c.json({
    kpis: {
      active_avl_count: avl.filter((r) => r.avl_status !== 'REMOVED' && r.avl_status !== 'SUSPENDED').length,
      due_review_30d: dueSoon30d,
      open_capa_count: openCapas.length,
      pending_approvals_count: pendingScorecards.length,
      active_cycles_count: cycles.length
    },
    grade_distribution: gradeCounts,
    avl,
    cycles,
    pending_approvals: pendingScorecards,
    open_capas: openCapas,
    sla_breaches: slaBreaches,
    notifications: recentAlerts
  });
});

const approvalSchema = z.object({
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  decision: z.enum(['APPROVED', 'REJECTED', 'REQUEST_REVISION']).default('APPROVED'),
  comment: z.string().optional(),
  capa_due_date: z.string().optional()
});

govRoutes.post(
  '/scorecards/:scorecardId/approvals',
  requireRoles('COMMITTEE_MEMBER', 'HEAD_PURCHASING', 'DIRECTOR', 'LECTURER_ADMIN'),
  async (c) => {
    const scorecardId = c.req.param('scorecardId');
    const user = c.get('user')!;
    const body = await c.req.json().catch(() => null);
    const parsed = approvalSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu phê duyệt không hợp lệ.' }, 400);
    }

    const sc = await c.env.DB.prepare(
      `SELECT sc.*, se.supplier_id, se.cycle_id, s.name AS supplier_name
       FROM scorecards sc
       JOIN supplier_evaluations se ON sc.supplier_eval_id = se.id
       JOIN suppliers s ON se.supplier_id = s.id
       WHERE sc.id = ?`
    )
      .bind(scorecardId)
      .first<{
        id: string;
        supplier_eval_id: string;
        supplier_id: string;
        cycle_id: string;
        supplier_name: string;
        total_score: number;
        grade: 'A' | 'B' | 'C' | 'D';
        weak_criteria_json: string;
        status: string;
        evaluator_id: string;
      }>();

    if (!sc) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy phiếu chấm điểm.' }, 404);
    if (sc.status === 'DRAFT') {
      return c.json({ error: 'ERR_SCORECARD_DRAFT', message: 'Phiếu điểm đang ở trạng thái nháp (DRAFT), cần nộp (SUBMITTED) trước khi ký duyệt.' }, 422);
    }

    const { level, decision, comment } = parsed.data;
    const allowedByLevel: Record<1 | 2 | 3, string[]> = {
      1: ['COMMITTEE_MEMBER', 'LECTURER_ADMIN'],
      2: ['HEAD_PURCHASING', 'LECTURER_ADMIN'],
      3: ['DIRECTOR', 'LECTURER_ADMIN']
    };
    if (!allowedByLevel[level].includes(user.role)) {
      return c.json({ error: 'ERR_FORBIDDEN_APPROVAL_LEVEL', message: `BR-11: Vai trò ${user.role} không được phép ký duyệt Cấp ${level}.` }, 403);
    }
    if (level >= 2 && sc.evaluator_id === user.id && user.role !== 'LECTURER_ADMIN') {
      return c.json({ error: 'ERR_SOD_VIOLATION', message: 'BR-11 (Separation of Duties): Người chấm phiếu điểm không được tự ký duyệt Cấp 2 hoặc Cấp 3.' }, 403);
    }

    const { results: existingApprovals } = await c.env.DB.prepare(
      'SELECT level, decision FROM approval_workflows WHERE scorecard_id = ? ORDER BY level ASC'
    )
      .bind(scorecardId)
      .all<{ level: number; decision: string }>();

    const hasApproved = (lvl: number) => existingApprovals.some((a) => a.level === lvl && a.decision === 'APPROVED');
    if (level === 2 && !hasApproved(1)) {
      return c.json({ error: 'ERR_SEQUENCE', message: 'Cần hoàn tất ký xác nhận Cấp 1 trước khi ký Cấp 2.' }, 422);
    }
    if (level === 3 && !hasApproved(2)) {
      return c.json({ error: 'ERR_SEQUENCE', message: 'Cần hoàn tất ký duyệt Cấp 2 trước khi Giám đốc ký Cấp 3.' }, 422);
    }

    const now = new Date().toISOString();
    const signatureHash = await sha256Hex(`${scorecardId}|L${level}|${user.id}|${decision}|${sc.total_score}|${now}`);

    await c.env.DB.prepare(
      `INSERT INTO approval_workflows (id, scorecard_id, level, approver_id, approver_role, decision, signature_hash, comment, signed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(scorecard_id, level) DO UPDATE SET
         approver_id = excluded.approver_id, approver_role = excluded.approver_role,
         decision = excluded.decision, signature_hash = excluded.signature_hash,
         comment = excluded.comment, signed_at = excluded.signed_at`
    )
      .bind(generateUuid(), scorecardId, level, user.id, user.role, decision, signatureHash, comment ?? null, now)
      .run();

    let nextStatus = sc.status;
    let avlAction: string | null = null;
    let capaCreatedId: string | null = null;

    if (decision !== 'APPROVED') {
      nextStatus = decision === 'REJECTED' ? 'REJECTED' : 'DRAFT';
    } else if (level === 1) {
      nextStatus = 'L1_SIGNED';
    } else if (level === 2) {
      nextStatus = 'L2_SIGNED';
    } else if (level === 3) {
      nextStatus = 'APPROVED';
      if (sc.grade === 'D') {
        avlAction = 'BLOCKED_GRADE_D_DISQUALIFIED';
        await c.env.DB.prepare("UPDATE suppliers SET status = 'DISQUALIFIED' WHERE id = ?").bind(sc.supplier_id).run();
        await c.env.DB.prepare(
          `UPDATE approved_vendor_list SET current_grade = 'D', avl_status = 'REMOVED', latest_score = ?, latest_eval_id = ?, next_review_date = NULL WHERE supplier_id = ?`
        )
          .bind(sc.total_score, sc.supplier_eval_id, sc.supplier_id)
          .run();
      } else {
        const avlStatus = sc.grade === 'A' ? 'PREFERRED_LONG_TERM' : sc.grade === 'B' ? 'APPROVED_ACTIVE' : 'CONDITIONAL_CAPA';
        const supplierStatus = sc.grade === 'C' ? 'CONDITIONAL' : 'ACTIVE_AVL';
        const nextReview = addMonthsIsoDate(sc.grade === 'C' ? 6 : 12);

        await c.env.DB.prepare(
          `INSERT INTO approved_vendor_list (id, supplier_id, latest_eval_id, latest_score, current_grade, avl_status, next_review_date, approved_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(supplier_id) DO UPDATE SET
             latest_eval_id = excluded.latest_eval_id, latest_score = excluded.latest_score,
             current_grade = excluded.current_grade, avl_status = excluded.avl_status,
             next_review_date = excluded.next_review_date, approved_at = excluded.approved_at`
        )
          .bind(generateUuid(), sc.supplier_id, sc.supplier_eval_id, sc.total_score, sc.grade, avlStatus, nextReview, now)
          .run();

        await c.env.DB.prepare('UPDATE suppliers SET status = ? WHERE id = ?').bind(supplierStatus, sc.supplier_id).run();
        avlAction = `AVL_UPDATED_${avlStatus}`;

        if (sc.grade === 'C') {
          const weakCodes = JSON.parse(sc.weak_criteria_json || '[]') as string[];
          const actionItems = weakCodes.map((code, idx) => ({
            id: `act-${idx + 1}`,
            criterion: code,
            action: `Khắc phục tiêu chí ${code} đạt <= 3 điểm trong kỳ đánh giá`,
            owner: sc.supplier_name,
            due: parsed.data.capa_due_date || addMonthsIsoDate(5),
            done: false
          }));
          capaCreatedId = generateUuid();
          await c.env.DB.prepare(
            `INSERT INTO capa_plans (id, supplier_eval_id, supplier_id, weak_criteria_json, action_items_json, due_date, status, created_by)
             VALUES (?, ?, ?, ?, ?, ?, 'OPEN', ?)`
          )
            .bind(capaCreatedId, sc.supplier_eval_id, sc.supplier_id, sc.weak_criteria_json, JSON.stringify(actionItems), parsed.data.capa_due_date || nextReview, user.id)
            .run();
        }
      }
      await c.env.DB.prepare("UPDATE evaluation_cycles SET status = 'STEP7_APPROVED' WHERE id = ?").bind(sc.cycle_id).run();
    }

    await c.env.DB.prepare('UPDATE scorecards SET status = ?, updated_at = ? WHERE id = ?').bind(nextStatus, now, scorecardId).run();

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: `AVL_APPROVAL_L${level}_${decision}`,
      entityType: 'scorecards',
      entityId: scorecardId,
      payloadDiff: { level, decision, grade: sc.grade, total_score: sc.total_score, signature_hash: signatureHash, avl_action: avlAction, capa_id: capaCreatedId }
    });

    return c.json({ ok: true, scorecard_id: scorecardId, level, decision, scorecard_status: nextStatus, signature_hash: signatureHash, grade: sc.grade, avl_action: avlAction, capa_created_id: capaCreatedId });
  }
);

govRoutes.get('/avl', requireAuth, async (c) => {
  const user = c.get('user')!;
  const grade = c.req.query('grade');
  const conditions: string[] = [];
  const binds: unknown[] = [];

  if (user.role === 'SUPPLIER' && user.supplier_id) {
    conditions.push('avl.supplier_id = ?');
    binds.push(user.supplier_id);
  }
  if (grade && ['A', 'B', 'C', 'D'].includes(grade)) {
    conditions.push('avl.current_grade = ?');
    binds.push(grade);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { results } = await c.env.DB.prepare(
    `SELECT avl.*, s.supplier_code, s.name AS supplier_name, s.industry, s.item_category, s.kraljic_class
     FROM approved_vendor_list avl JOIN suppliers s ON avl.supplier_id = s.id
     ${where}
     ORDER BY avl.latest_score DESC`
  )
    .bind(...binds)
    .all();

  return c.json({ avl: results });
});

govRoutes.get('/suppliers/:id/monitoring', requireAuth, async (c) => {
  const supplierId = c.req.param('id');
  const { results } = await c.env.DB.prepare(
    `SELECT ml.*, u.full_name AS recorder_name
     FROM monitoring_logs ml JOIN users u ON ml.recorded_by = u.id
     WHERE ml.supplier_id = ? ORDER BY ml.monitor_month ASC`
  )
    .bind(supplierId)
    .all();
  return c.json({ logs: results });
});

const monitoringSchema = z.object({
  monitor_month: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  lot_acceptance_pct: z.number().min(0).max(100),
  otif_pct: z.number().min(0).max(100),
  complaint_count: z.number().int().min(0).default(0),
  note: z.string().optional()
});

govRoutes.post(
  '/suppliers/:id/monitoring',
  requireRoles('PURCHASING_LEGAL', 'HEAD_PURCHASING', 'COMMITTEE_MEMBER', 'LECTURER_ADMIN'),
  async (c) => {
    const supplierId = c.req.param('id');
    const body = await c.req.json().catch(() => null);
    const parsed = monitoringSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu KPI giám sát không hợp lệ.' }, 400);
    }

    const d = parsed.data;
    const monthNormalized = d.monitor_month.length === 7 ? `${d.monitor_month}-01` : d.monitor_month;
    const slaAlert = d.lot_acceptance_pct < 95 || d.otif_pct < 90 || d.complaint_count >= 3;
    const user = c.get('user')!;
    const id = generateUuid();

    await c.env.DB.prepare(
      `INSERT INTO monitoring_logs (id, supplier_id, monitor_month, lot_acceptance_pct, otif_pct, complaint_count, sla_alert, note, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(supplier_id, monitor_month) DO UPDATE SET
         lot_acceptance_pct = excluded.lot_acceptance_pct, otif_pct = excluded.otif_pct,
         complaint_count = excluded.complaint_count, sla_alert = excluded.sla_alert,
         note = excluded.note, recorded_by = excluded.recorded_by`
    )
      .bind(id, supplierId, monthNormalized, d.lot_acceptance_pct, d.otif_pct, d.complaint_count, slaAlert ? 1 : 0, d.note ?? null, user.id)
      .run();

    if (slaAlert) {
      const sup = await c.env.DB.prepare('SELECT name FROM suppliers WHERE id = ?').bind(supplierId).first<{ name: string }>();
      await c.env.DB.prepare(
        `INSERT OR IGNORE INTO in_app_notifications (id, target_role, severity, title, message, link_path, dedup_key)
         VALUES (?, 'HEAD_PURCHASING', 'CRITICAL', ?, ?, '/monitoring', ?)`
      )
        .bind(
          generateUuid(),
          `Cảnh báo suy giảm SLA: ${sup?.name ?? supplierId}`,
          `Tháng ${monthNormalized.slice(0, 7)}: QA đạt ${d.lot_acceptance_pct}%, OTIF ${d.otif_pct}%, ${d.complaint_count} khiếu nại.`,
          `sla-${supplierId}-${monthNormalized}`
        )
        .run();
    }

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'MONITORING_KPI_RECORDED',
      entityType: 'monitoring_logs',
      entityId: `${supplierId}:${monthNormalized}`,
      payloadDiff: { ...d, sla_alert: slaAlert }
    });

    return c.json({ ok: true, sla_alert: slaAlert, monitor_month: monthNormalized }, 201);
  }
);

govRoutes.get('/capa', requireAuth, async (c) => {
  const user = c.get('user')!;
  const where = user.role === 'SUPPLIER' && user.supplier_id ? 'WHERE cp.supplier_id = ?' : '';
  const stmt = c.env.DB.prepare(
    `SELECT cp.*, s.name AS supplier_name, s.supplier_code
     FROM capa_plans cp JOIN suppliers s ON cp.supplier_id = s.id
     ${where}
     ORDER BY cp.due_date ASC`
  );
  const { results } = user.role === 'SUPPLIER' && user.supplier_id ? await stmt.bind(user.supplier_id).all() : await stmt.all();
  return c.json({ capa_plans: results });
});

govRoutes.patch(
  '/capa/:id',
  requireRoles('SUPPLIER', 'PURCHASING_LEGAL', 'HEAD_PURCHASING', 'COMMITTEE_MEMBER', 'LECTURER_ADMIN'),
  async (c) => {
    const id = c.req.param('id');
    const user = c.get('user')!;
    const existing = await c.env.DB.prepare('SELECT * FROM capa_plans WHERE id = ?')
      .bind(id)
      .first<{ id: string; supplier_id: string; status: string }>();

    if (!existing) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy kế hoạch CAPA.' }, 404);
    if (user.role === 'SUPPLIER' && existing.supplier_id !== user.supplier_id) {
      return c.json({ error: 'ERR_FORBIDDEN', message: 'Nhà cung cấp chỉ được cập nhật CAPA của chính mình.' }, 403);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      status?: string;
      supplier_response_note?: string;
      action_items?: unknown[];
    };

    const nextStatus = body.status ?? existing.status;
    if (user.role === 'SUPPLIER' && nextStatus === 'VERIFIED_CLOSED') {
      return c.json({ error: 'ERR_FORBIDDEN', message: 'Chỉ QA / Trưởng phòng Mua hàng mới có quyền đóng xác minh CAPA.' }, 403);
    }

    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE capa_plans
       SET status = ?,
           supplier_response_note = COALESCE(?, supplier_response_note),
           action_items_json = COALESCE(?, action_items_json),
           verified_by = CASE WHEN ? = 'VERIFIED_CLOSED' THEN ? ELSE verified_by END,
           verified_at = CASE WHEN ? = 'VERIFIED_CLOSED' THEN ? ELSE verified_at END
       WHERE id = ?`
    )
      .bind(nextStatus, body.supplier_response_note ?? null, body.action_items ? JSON.stringify(body.action_items) : null, nextStatus, user.id, nextStatus, now, id)
      .run();

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: `CAPA_STATUS_${nextStatus}`,
      entityType: 'capa_plans',
      entityId: id,
      payloadDiff: { prev_status: existing.status, next_status: nextStatus }
    });

    return c.json({ ok: true, id, status: nextStatus });
  }
);

govRoutes.post(
  '/capa/:id/evidence',
  requireRoles('SUPPLIER', 'PURCHASING_LEGAL', 'HEAD_PURCHASING', 'LECTURER_ADMIN'),
  async (c) => {
    const id = c.req.param('id');
    const user = c.get('user')!;
    const existing = await c.env.DB.prepare('SELECT id, supplier_id FROM capa_plans WHERE id = ?')
      .bind(id)
      .first<{ id: string; supplier_id: string }>();

    if (!existing) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy kế hoạch CAPA.' }, 404);
    if (user.role === 'SUPPLIER' && existing.supplier_id !== user.supplier_id) {
      return c.json({ error: 'ERR_FORBIDDEN', message: 'Không có quyền nộp minh chứng cho CAPA này.' }, 403);
    }

    const formData = await c.req.formData().catch(() => null);
    const file = formData?.get('file');
    const note = String(formData?.get('note') || '').trim();
    if (!(file instanceof File)) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Thiếu tệp minh chứng CAPA.' }, 400);
    }
    if (file.size > 10 * 1024 * 1024) {
      return c.json({ error: 'ERR_FILE_TOO_LARGE', message: 'Dung lượng tệp vượt quá 10 MB.' }, 413);
    }

    const r2Key = `capa/${id}/${generateUuid()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    await c.env.EVIDENCES_BUCKET.put(r2Key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type || 'application/octet-stream' }
    });

    await c.env.DB.prepare(
      `UPDATE capa_plans SET status = 'SUBMITTED', supplier_response_note = COALESCE(?, supplier_response_note), evidence_r2_key = ?, evidence_file_name = ? WHERE id = ?`
    )
      .bind(note || null, r2Key, file.name, id)
      .run();

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'CAPA_EVIDENCE_SUBMITTED',
      entityType: 'capa_plans',
      entityId: id,
      payloadDiff: { file_name: file.name, r2_key: r2Key }
    });

    return c.json({ ok: true, id, status: 'SUBMITTED', file_name: file.name });
  }
);

govRoutes.get('/notifications', requireAuth, async (c) => {
  const user = c.get('user')!;
  const { results } = await c.env.DB.prepare(
    `SELECT * FROM in_app_notifications
     WHERE target_role IS NULL OR target_role = ? OR target_user_id = ?
     ORDER BY is_read ASC, created_at DESC LIMIT 30`
  )
    .bind(user.role, user.id)
    .all();
  return c.json({ notifications: results });
});

govRoutes.patch('/notifications/:id/read', requireAuth, async (c) => {
  const id = c.req.param('id');
  await c.env.DB.prepare('UPDATE in_app_notifications SET is_read = 1 WHERE id = ?').bind(id).run();
  return c.json({ ok: true });
});

govRoutes.get('/audit-logs', requireRoles('LECTURER_ADMIN', 'HEAD_PURCHASING', 'DIRECTOR'), async (c) => {
  const limit = Math.min(200, Number(c.req.query('limit') || 80));
  const { results } = await c.env.DB.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?').bind(limit).all();
  return c.json({ audit_logs: results });
});

govRoutes.get('/audit-logs/verify', requireRoles('LECTURER_ADMIN', 'HEAD_PURCHASING', 'DIRECTOR'), async (c) => {
  const report = await verifyAuditChain(c.env.DB);
  return c.json(report);
});

export default govRoutes;
