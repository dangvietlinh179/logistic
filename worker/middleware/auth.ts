import type { MiddlewareHandler } from 'hono';
import type { AuthUser, Department, RoleCode } from '../../shared/types';
import { verifyJwt } from '../lib/crypto';

export interface AppVariables {
  user: AuthUser | null;
}

export type AppEnv = {
  Bindings: Env;
  Variables: AppVariables;
};

export function getJwtSecret(env: Env): string {
  const secret = (env as unknown as Record<string, string | undefined>).JWT_SECRET;
  if (secret && secret.length >= 16) return secret;
  return 'vnuis-fallback-jwt-secret-set-wrangler-secret-in-prod';
}

export function getRefreshSecret(env: Env): string {
  const secret = (env as unknown as Record<string, string | undefined>).REFRESH_SECRET;
  if (secret && secret.length >= 16) return secret;
  return 'vnuis-fallback-refresh-secret-set-wrangler-secret-in-prod';
}

export const optionalAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const payload = await verifyJwt(token, getJwtSecret(c.env));
    if (payload) {
      c.set('user', {
        id: payload.sub,
        email: payload.email,
        full_name: payload.full_name,
        department: payload.department as Department,
        role: payload.role,
        role_name_vi: payload.role_name_vi,
        supplier_id: payload.supplier_id ?? null
      });
      await next();
      return;
    }
  }
  c.set('user', null);
  await next();
};

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = c.get('user');
  if (!user) {
    return c.json(
      {
        error: 'ERR_UNAUTHORIZED',
        message: 'Vui lòng đăng nhập (hoặc chọn vai trò trên Quick Demo Switcher) để thực hiện thao tác này.'
      },
      401
    );
  }
  await next();
};

export function requireRoles(...allowed: RoleCode[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'ERR_UNAUTHORIZED', message: 'Chưa xác thực người dùng.' }, 401);
    }
    if (!allowed.includes(user.role)) {
      return c.json(
        {
          error: 'ERR_FORBIDDEN_RBAC',
          message: `Vai trò hiện tại (${user.role_name_vi}) không có quyền thực hiện thao tác này. Yêu cầu: ${allowed.join(', ')}.`
        },
        403
      );
    }
    await next();
  };
}
