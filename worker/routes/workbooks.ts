import { Hono } from 'hono';
import {
  COFFEE_ROASTERY_SUB_CRITERIA,
  DEMO_1_AHP_CRITERIA,
  DEMO_1_AHP_UPPER_TRIANGLE,
  DEMO_3_TOPSIS_ALTERNATIVES,
  DEMO_3_TOPSIS_CRITERIA,
  GENERAL_SUB_CRITERIA
} from '../../shared/constants';
import { exportExcelWorkbook, importExcelWorkbook, type ExportWorkbookOptions } from '../../shared/excel/workbook';
import type { WeightSourceMode } from '../../shared/types';
import { writeAuditLog } from '../lib/audit';
import { requireAuth, type AppEnv } from '../middleware/auth';

const workbookRoutes = new Hono<AppEnv>();

workbookRoutes.post('/import', async (c) => {
  const formData = await c.req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!(file instanceof File)) {
    return c.json({ error: 'ERR_VALIDATION', message: 'Vui lòng đính kèm tệp Excel .xlsx (field "file").' }, 400);
  }
  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    return c.json({ error: 'ERR_FILE_TYPE', message: 'Chỉ hỗ trợ tệp định dạng .xlsx (Office Open XML).' }, 400);
  }
  if (file.size > 10 * 1024 * 1024) {
    return c.json({ error: 'ERR_FILE_TOO_LARGE', message: 'Dung lượng tệp Excel vượt quá giới hạn 10 MB (NFR-05).' }, 413);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const parsed = importExcelWorkbook(bytes);

  const user = c.get('user');
  if (user) {
    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'WORKBOOK_IMPORTED',
      entityType: 'workbooks',
      entityId: file.name,
      payloadDiff: { status: parsed.validation_status, summary: parsed.parsed_summary }
    });
  }

  return c.json(parsed, parsed.validation_status === 'VALID' ? 200 : 422);
});

workbookRoutes.post('/export', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as ExportWorkbookOptions;
  try {
    const bytes = exportExcelWorkbook(body);
    return new Response(bytes as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="VNU-IS_G16_Supplier_Evaluation_Model.xlsx"'
      }
    });
  } catch (err) {
    return c.json({ error: 'ERR_EXPORT', message: err instanceof Error ? err.message : String(err) }, 422);
  }
});

workbookRoutes.get('/cycles/:id/export', requireAuth, async (c) => {
  const cycleId = c.req.param('id');
  const cycle = await c.env.DB.prepare(
    `SELECT ec.*, ct.code AS template_code, ct.name_vi AS template_name_vi
     FROM evaluation_cycles ec JOIN criteria_templates ct ON ec.template_id = ct.id
     WHERE ec.id = ?`
  )
    .bind(cycleId)
    .first<{ id: string; name: string; template_code: string; template_name_vi: string }>();

  if (!cycle) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy kỳ đánh giá.' }, 404);

  const [ahpSession, weightCfg] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM ahp_sessions WHERE cycle_id = ? ORDER BY is_locked DESC, created_at DESC LIMIT 1')
      .bind(cycleId)
      .first<{ id: string; criteria_json: string; consensus_matrix_json: string }>(),
    c.env.DB.prepare('SELECT * FROM weight_configurations WHERE cycle_id = ?')
      .bind(cycleId)
      .first<{ weight_source_mode: number }>()
  ]);

  let ahpCriteria = DEMO_1_AHP_CRITERIA;
  let ahpUpper = DEMO_1_AHP_UPPER_TRIANGLE;

  if (ahpSession) {
    ahpCriteria = JSON.parse(ahpSession.criteria_json);
    const mat = JSON.parse(ahpSession.consensus_matrix_json) as number[][];
    const ut: Record<string, number> = {};
    for (let i = 0; i < ahpCriteria.length; i++) {
      for (let j = i + 1; j < ahpCriteria.length; j++) {
        ut[`${ahpCriteria[i].code}-${ahpCriteria[j].code}`] = mat[i][j];
      }
    }
    ahpUpper = ut;
  }

  const mode = (weightCfg?.weight_source_mode ?? 1) as WeightSourceMode;
  const subDefs = cycle.template_code === 'COFFEE_ROASTERY' ? COFFEE_ROASTERY_SUB_CRITERIA : GENERAL_SUB_CRITERIA;

  const bytes = exportExcelWorkbook({
    ahpCriteria,
    ahpUpperTriangle: ahpUpper,
    weightSourceMode: mode,
    subCriteriaDefs: subDefs,
    topsisCriteria: DEMO_3_TOPSIS_CRITERIA,
    topsisAlternatives: DEMO_3_TOPSIS_ALTERNATIVES
  });

  const safeFile = cycle.name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48);
  return new Response(bytes as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${safeFile}_Workbook.xlsx"`
    }
  });
});

export default workbookRoutes;
