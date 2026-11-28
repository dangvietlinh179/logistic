import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthUser, Department, RoleCode } from '../../shared/types';
import { writeAuditLog } from '../lib/audit';
import { generateOpaqueToken, generateUuid, sha256Hex, signJwt, verifyPassword } from '../lib/crypto';
import { getJwtSecret, requireAuth, requireRoles, type AppEnv } from '../middleware/auth';

const authRoutes = new Hono<AppEnv>();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4)
});

const demoSwitchSchema = z.object({
  role: z.enum([
    'LECTURER_ADMIN',
    'STUDENT_SANDBOX',
    'HEAD_PURCHASING',
    'PURCHASING_LEGAL',
    'COMMITTEE_MEMBER',
    'DIRECTOR',
    'SUPPLIER'
  ])
});

async function issueSessionTokens(db: D1Database, user: AuthUser, jwtSecret: string) {
  const accessToken = await signJwt(user, jwtSecret, 1800);
  const refreshToken = generateOpaqueToken();
  const refreshHash = await sha256Hex(refreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();

  await db
    .prepare('INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)')
    .bind(generateUuid(), user.id, refreshHash, expiresAt)
    .run();

  return { access_token: accessToken, refresh_token: refreshToken, expires_in: 1800 };
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  department: string;
  role_code: RoleCode;
  role_name_vi: string;
  supplier_id: string | null;
  is_active: number;
}

function toAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    department: row.department as Department,
    role: row.role_code,
    role_name_vi: row.role_name_vi,
    supplier_id: row.supplier_id
  };
}

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'ERR_VALIDATION', message: 'Email hoặc mật khẩu không đúng định dạng.' }, 400);
  }

  const row = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.password_hash, u.full_name, u.department, u.supplier_id, u.is_active,
            r.code AS role_code, r.name_vi AS role_name_vi
     FROM users u JOIN roles r ON u.role_id = r.id
     WHERE lower(u.email) = lower(?)`
  )
    .bind(parsed.data.email)
    .first<UserRow>();

  if (!row || !row.is_active) {
    return c.json({ error: 'ERR_INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không chính xác.' }, 401);
  }

  const ok = await verifyPassword(parsed.data.password, row.password_hash);
  if (!ok) {
    return c.json({ error: 'ERR_INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không chính xác.' }, 401);
  }

  const user = toAuthUser(row);
  const tokens = await issueSessionTokens(c.env.DB, user, getJwtSecret(c.env));
  await writeAuditLog(c.env.DB, {
    actor: user,
    action: 'USER_LOGIN',
    entityType: 'users',
    entityId: user.id,
    payloadDiff: { email: user.email, role: user.role }
  });

  return c.json({ user, ...tokens });
});

authRoutes.post('/demo-switch', async (c) => {
  if (c.env.DEMO_ROLE_SWITCHER_ENABLED !== 'true') {
    return c.json({ error: 'ERR_DISABLED', message: 'Quick Demo Role Switcher đang tắt.' }, 403);
  }
  const body = await c.req.json().catch(() => null);
  const parsed = demoSwitchSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'ERR_VALIDATION', message: 'Vai trò không hợp lệ.' }, 400);
  }

  const row = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.password_hash, u.full_name, u.department, u.supplier_id, u.is_active,
            r.code AS role_code, r.name_vi AS role_name_vi
     FROM users u JOIN roles r ON u.role_id = r.id
     WHERE r.code = ? AND u.is_active = 1
     ORDER BY u.id ASC LIMIT 1`
  )
    .bind(parsed.data.role)
    .first<UserRow>();

  if (!row) {
    return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy tài khoản demo cho vai trò này.' }, 404);
  }

  const user = toAuthUser(row);
  const tokens = await issueSessionTokens(c.env.DB, user, getJwtSecret(c.env));
  return c.json({ user, ...tokens });
});

authRoutes.post('/refresh', async (c) => {
  const body = await c.req.json<{ refresh_token?: string }>().catch(() => ({} as { refresh_token?: string }));
  if (!body.refresh_token) {
    return c.json({ error: 'ERR_VALIDATION', message: 'Thiếu refresh_token.' }, 400);
  }
  const tokenHash = await sha256Hex(body.refresh_token);
  const stored = await c.env.DB.prepare(
    'SELECT id, user_id, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = ?'
  )
    .bind(tokenHash)
    .first<{ id: string; user_id: string; expires_at: string; revoked_at: string | null }>();

  if (!stored || stored.revoked_at || new Date(stored.expires_at).getTime() < Date.now()) {
    return c.json({ error: 'ERR_INVALID_REFRESH', message: 'Refresh token hết hạn hoặc đã thu hồi.' }, 401);
  }

  await c.env.DB.prepare('UPDATE refresh_tokens SET revoked_at = ? WHERE id = ?')
    .bind(new Date().toISOString(), stored.id)
    .run();

  const row = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.password_hash, u.full_name, u.department, u.supplier_id, u.is_active,
            r.code AS role_code, r.name_vi AS role_name_vi
     FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`
  )
    .bind(stored.user_id)
    .first<UserRow>();

  if (!row || !row.is_active) {
    return c.json({ error: 'ERR_UNAUTHORIZED', message: 'Tài khoản không khả dụng.' }, 401);
  }

  const user = toAuthUser(row);
  const tokens = await issueSessionTokens(c.env.DB, user, getJwtSecret(c.env));
  return c.json({ user, ...tokens });
});

authRoutes.post('/logout', async (c) => {
  const body = await c.req.json<{ refresh_token?: string }>().catch(() => ({} as { refresh_token?: string }));
  if (body.refresh_token) {
    const tokenHash = await sha256Hex(body.refresh_token);
    await c.env.DB.prepare('UPDATE refresh_tokens SET revoked_at = ? WHERE token_hash = ?')
      .bind(new Date().toISOString(), tokenHash)
      .run();
  }
  return c.json({ ok: true });
});

authRoutes.get('/me', requireAuth, (c) => {
  return c.json({ user: c.get('user') });
});

authRoutes.get('/demo-accounts', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.full_name, u.department, r.code AS role, r.name_vi AS role_name_vi, r.description_vi
     FROM users u JOIN roles r ON u.role_id = r.id
     WHERE u.is_active = 1
     ORDER BY r.id ASC, u.id ASC`
  ).all();
  return c.json({
    demo_switcher_enabled: c.env.DEMO_ROLE_SWITCHER_ENABLED === 'true',
    accounts: results
  });
});

authRoutes.get('/users', requireRoles('LECTURER_ADMIN', 'HEAD_PURCHASING', 'PURCHASING_LEGAL', 'DIRECTOR'), async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.full_name, u.department, u.supplier_id, u.is_active,
            r.code AS role, r.name_vi AS role_name_vi
     FROM users u JOIN roles r ON u.role_id = r.id
     ORDER BY u.department ASC, u.full_name ASC`
  ).all();
  return c.json({ users: results });
});

export default authRoutes;
