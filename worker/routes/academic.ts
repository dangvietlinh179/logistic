import { Hono } from 'hono';
import { z } from 'zod';
import {
  ACADEMIC_REFERENCES,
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
  DEMO_3_TOPSIS_DECOY_E,
  EIGHT_STEP_PROCESS,
  GENERAL_SUB_CRITERIA,
  GLOSSARY_ENTRIES,
  MODEL_COMPARISON_MATRIX,
  PROJECT_METADATA,
  SCOPUS_BIBLIOMETRICS,
  SCOPUS_QUERY_STRING
} from '../../shared/constants';
import { writeAuditLog } from '../lib/audit';
import { requireRoles, type AppEnv } from '../middleware/auth';

const academicRoutes = new Hono<AppEnv>();

academicRoutes.get('/hub', async (c) => {
  const { results: articles } = await c.env.DB.prepare(
    'SELECT slug, title_vi, section_type, body_markdown, updated_at FROM academic_articles ORDER BY slug ASC'
  ).all();

  return c.json({
    project: PROJECT_METADATA,
    scopus_query: SCOPUS_QUERY_STRING,
    scopus: SCOPUS_BIBLIOMETRICS,
    comparison_matrix: MODEL_COMPARISON_MATRIX,
    glossary: GLOSSARY_ENTRIES,
    references: ACADEMIC_REFERENCES,
    eight_step_process: EIGHT_STEP_PROCESS,
    articles,
    demos: {
      demo1_ahp: {
        criteria: DEMO_1_AHP_CRITERIA,
        upper_triangle: DEMO_1_AHP_UPPER_TRIANGLE
      },
      demo2_roastery_x: {
        supplier_name: 'Roastery X',
        template_code: 'COFFEE_ROASTERY',
        sub_criteria: COFFEE_ROASTERY_SUB_CRITERIA,
        scores: DEMO_2_ROASTERY_X_SCORES
      },
      demo3_topsis_dea: {
        topsis_criteria: DEMO_3_TOPSIS_CRITERIA,
        topsis_alternatives: DEMO_3_TOPSIS_ALTERNATIVES,
        topsis_decoy_e: DEMO_3_TOPSIS_DECOY_E,
        dea_inputs: DEA_DEFAULT_INPUTS,
        dea_outputs: DEA_DEFAULT_OUTPUTS,
        dea_8_dmus: DEMO_3_DEA_8_DMUS,
        dea_12_dmus: DEMO_3_DEA_12_DMUS
      }
    },
    general_sub_criteria: GENERAL_SUB_CRITERIA
  });
});

const updateArticleSchema = z.object({
  title_vi: z.string().min(3).max(200),
  body_markdown: z.string().min(10).max(10000)
});

academicRoutes.put('/articles/:slug', requireRoles('LECTURER_ADMIN'), async (c) => {
  const slug = c.req.param('slug');
  const body = await c.req.json().catch(() => null);
  const parsed = updateArticleSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'ERR_VALIDATION', message: 'Tiêu đề hoặc nội dung bài học liệu không hợp lệ.' }, 400);
  }

  const user = c.get('user')!;
  const now = new Date().toISOString();
  await c.env.DB.prepare(
    `INSERT INTO academic_articles (slug, title_vi, section_type, body_markdown, updated_by, updated_at)
     VALUES (?, ?, 'CUSTOM', ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET title_vi = excluded.title_vi, body_markdown = excluded.body_markdown, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
  )
    .bind(slug, parsed.data.title_vi, parsed.data.body_markdown, user.id, now)
    .run();

  await writeAuditLog(c.env.DB, {
    actor: user,
    action: 'ACADEMIC_ARTICLE_UPDATED',
    entityType: 'academic_articles',
    entityId: slug,
    payloadDiff: { title_vi: parsed.data.title_vi }
  });

  return c.json({ ok: true, slug, updated_at: now });
});

export default academicRoutes;
