import { Hono } from 'hono';
import { generateUuid } from './lib/crypto';
import { optionalAuth, type AppEnv } from './middleware/auth';
import academicRoutes from './routes/academic';
import authRoutes from './routes/auth';
import calcRoutes from './routes/calculation';
import govRoutes from './routes/governance';
import workbookRoutes from './routes/workbooks';
import workflowRoutes from './routes/workflow';

const app = new Hono<AppEnv>();

app.use('/api/*', async (c, next) => {
  const start = Date.now();
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  console.log(
    JSON.stringify({
      message: 'api_request',
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      duration_ms: Date.now() - start
    })
  );
});

app.use('/api/*', optionalAuth);

app.get('/api/v1/health', async (c) => {
  const dbCheck = await c.env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>().catch(() => null);
  return c.json({
    status: 'ok',
    app: c.env.APP_NAME,
    d1_connected: dbCheck?.ok === 1,
    timestamp: new Date().toISOString()
  });
});

app.route('/api/v1/auth', authRoutes);
app.route('/api/v1/academic', academicRoutes);
app.route('/api/v1', workflowRoutes);
app.route('/api/v1', calcRoutes);
app.route('/api/v1', govRoutes);
app.route('/api/v1/workbooks', workbookRoutes);

// Alias SRS path: GET /api/v1/cycles/:id/workbooks/export
app.get('/api/v1/cycles/:id/workbooks/export', (c) => {
  const id = c.req.param('id');
  const url = new URL(c.req.url);
  url.pathname = `/api/v1/workbooks/cycles/${id}/export`;
  return app.fetch(new Request(url.toString(), c.req.raw), c.env, c.executionCtx);
});

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      message: 'unhandled_api_error',
      path: c.req.path,
      error: err instanceof Error ? err.message : String(err)
    })
  );
  return c.json({ error: 'ERR_INTERNAL', message: 'Lỗi máy chủ nội bộ. Vui lòng thử lại sau.' }, 500);
});

async function runDailyMonitoringCron(env: Env): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const in7Days = new Date(Date.now() + 7 * 86400 * 1000).toISOString().slice(0, 10);
  const in30Days = new Date(Date.now() + 30 * 86400 * 1000).toISOString().slice(0, 10);

  await env.DB.prepare(
    `UPDATE capa_plans SET status = 'OVERDUE'
     WHERE status IN ('OPEN', 'IN_PROGRESS') AND due_date < ?`
  )
    .bind(today)
    .run();

  const { results: upcoming } = await env.DB.prepare(
    `SELECT avl.supplier_id, avl.current_grade, avl.next_review_date, s.name AS supplier_name
     FROM approved_vendor_list avl JOIN suppliers s ON avl.supplier_id = s.id
     WHERE avl.avl_status IN ('PREFERRED_LONG_TERM', 'APPROVED_ACTIVE', 'CONDITIONAL_CAPA')
       AND avl.next_review_date IS NOT NULL AND avl.next_review_date <= ?`
  )
    .bind(in30Days)
    .all<{ supplier_id: string; current_grade: string; next_review_date: string; supplier_name: string }>();

  for (const row of upcoming) {
    const bucket = row.next_review_date < today ? 'OVERDUE' : row.next_review_date <= in7Days ? '7D' : '30D';
    const severity = bucket === 'OVERDUE' ? 'CRITICAL' : bucket === '7D' ? 'WARNING' : 'INFO';
    await env.DB.prepare(
      `INSERT OR IGNORE INTO in_app_notifications (id, target_role, severity, title, message, link_path, dedup_key)
       VALUES (?, 'HEAD_PURCHASING', ?, ?, ?, '/monitoring', ?)`
    )
      .bind(
        generateUuid(),
        severity,
        `Nhắc lịch tái đánh giá (${bucket}): ${row.supplier_name}`,
        `NCC Hạng ${row.current_grade} có hạn tái đánh giá định kỳ vào ngày ${row.next_review_date}.`,
        `review-${row.supplier_id}-${row.next_review_date}-${bucket}`
      )
      .run();
  }

  console.log(JSON.stringify({ message: 'daily_monitoring_cron_completed', today, upcoming_reviews_flagged: upcoming.length }));
}

export { app };

export default {
  fetch: app.fetch,
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(runDailyMonitoringCron(env));
  }
} satisfies ExportedHandler<Env>;
