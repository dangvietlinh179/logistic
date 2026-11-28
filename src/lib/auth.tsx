import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AuthUser, RoleCode } from '../../shared/types';
import { apiFetch, clearAuthSession, getStoredToken, getStoredUser, saveAuthSession } from './api';

export interface RoleOption {
  role: RoleCode;
  shortLabel: string;
  actorCode: string;
  badgeColor: string;
  email: string;
}

export const DEMO_ROLE_OPTIONS: RoleOption[] = [
  { role: 'LECTURER_ADMIN', shortLabel: 'Giảng viên / Admin', actorCode: 'ACT-01', badgeColor: 'bg-purple-100 text-purple-800 border-purple-200', email: 'lecturer@vnuis.edu.vn' },
  { role: 'STUDENT_SANDBOX', shortLabel: 'Sinh viên (Sandbox)', actorCode: 'ACT-02', badgeColor: 'bg-sky-100 text-sky-800 border-sky-200', email: 'student@vnuis.edu.vn' },
  { role: 'HEAD_PURCHASING', shortLabel: 'Trưởng phòng Mua hàng', actorCode: 'ACT-03', badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200', email: 'head.purchasing@company.vn' },
  { role: 'PURCHASING_LEGAL', shortLabel: 'Mua hàng / Pháp chế', actorCode: 'ACT-04', badgeColor: 'bg-teal-100 text-teal-800 border-teal-200', email: 'purchasing.legal@company.vn' },
  { role: 'COMMITTEE_MEMBER', shortLabel: 'Thành viên Hội đồng (QA)', actorCode: 'ACT-05', badgeColor: 'bg-amber-100 text-amber-800 border-amber-200', email: 'qa.committee@company.vn' },
  { role: 'DIRECTOR', shortLabel: 'Ban Giám đốc (Cấp 3)', actorCode: 'ACT-06', badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200', email: 'director@company.vn' },
  { role: 'SUPPLIER', shortLabel: 'Nhà cung cấp (Portal)', actorCode: 'ACT-07', badgeColor: 'bg-rose-100 text-rose-800 border-rose-200', email: 'supplier@mekongbeans.vn' }
];

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  switching: boolean;
  login: (email: string, password: string) => Promise<void>;
  switchDemoRole: (role: RoleCode) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser<AuthUser>());
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch<{ user: AuthUser }>('/api/v1/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        clearAuthSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ user: AuthUser; access_token: string; refresh_token: string }>(
      '/api/v1/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        skipAuth: true
      }
    );
    saveAuthSession(res.access_token, res.refresh_token, res.user);
    setUser(res.user);
  }, []);

  const switchDemoRole = useCallback(async (role: RoleCode) => {
    setSwitching(true);
    try {
      const res = await apiFetch<{ user: AuthUser; access_token: string; refresh_token: string }>(
        '/api/v1/auth/demo-switch',
        {
          method: 'POST',
          body: JSON.stringify({ role }),
          skipAuth: true
        }
      );
      saveAuthSession(res.access_token, res.refresh_token, res.user);
      setUser(res.user);
    } finally {
      setSwitching(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await apiFetch('/api/v1/auth/logout', { method: 'POST', body: JSON.stringify({}) }).catch(() => {});
    clearAuthSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, switching, login, switchDemoRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
