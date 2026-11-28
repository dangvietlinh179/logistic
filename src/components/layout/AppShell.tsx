import {
  Activity,
  Bell,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  FlaskConical,
  GitBranch,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Scale,
  ShieldCheck,
  UserCircle2,
  X
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { DEMO_ROLE_OPTIONS, useAuth } from '../../lib/auth';

interface NotificationItem {
  id: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  link_path?: string;
  is_read: number;
  created_at: string;
}

const NAV_ITEMS = [
  { to: '/', label: 'Học liệu', icon: BookOpen, badge: 'UI-01' },
  { to: '/simulation', label: 'Mô phỏng Lab', icon: FlaskConical, badge: 'UI-06' },
  { to: '/ahp-weights', label: 'AHP & Trọng số', icon: Scale, badge: 'UI-04' },
  { to: '/dashboard', label: 'Dashboard & AVL', icon: LayoutDashboard, badge: 'UI-02' },
  { to: '/workflow', label: 'Quy trình 8 Bước', icon: GitBranch, badge: 'UI-03' },
  { to: '/scorecard', label: 'Scorecard & Duyệt', icon: ClipboardCheck, badge: 'UI-05' },
  { to: '/monitoring', label: 'Giám sát & CAPA', icon: Activity, badge: 'B8' },
  { to: '/audit', label: 'Kiểm toán', icon: ShieldCheck, badge: 'SHA' }
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, switching, switchDemoRole, logout } = useAuth();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setRoleMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    apiFetch<{ notifications: NotificationItem[] }>('/api/v1/notifications')
      .then((res) => setNotifications(res.notifications || []))
      .catch(() => {});
  }, [user, location.pathname]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const activeRoleOpt = DEMO_ROLE_OPTIONS.find((r) => r.role === user?.role);

  const markRead = async (n: NotificationItem) => {
    await apiFetch(`/api/v1/notifications/${n.id}/read`, { method: 'PATCH' }).catch(() => {});
    setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: 1 } : x)));
    if (n.link_path) navigate(n.link_path);
    setNotifOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Institutional Navigation Bar */}
      <header className="no-print sticky top-0 z-40 bg-vnu-navy text-white border-b border-vnu-navy-light shadow-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 rounded-lg bg-white p-1 flex items-center justify-center shadow-sm">
              <img src="/assets/vnu-is-logo.jpg" alt="VNU-IS Logo" className="w-full h-full object-contain" />
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="font-extrabold text-sm tracking-tight text-white">
                Supplier Evaluation <span className="text-vnu-gold-light">DSS</span>
              </div>
              <div className="text-[10px] text-slate-300 font-medium">
                VNU-IS • Purchasing Management • Nhóm 16
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-vnu-gold text-vnu-navy shadow-sm'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Controls: Notifications + Quick Demo Role Switcher */}
          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setRoleMenuOpen(false);
                  }}
                  className="relative p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Thông báo hệ thống"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden z-50">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-vnu-navy">Thông báo & Nhắc lịch Bước 8</span>
                      <span className="text-[11px] text-slate-500">{unreadCount} chưa đọc</span>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-xs text-slate-500 text-center">Không có thông báo mới.</div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => markRead(n)}
                            className={`w-full text-left p-3 hover:bg-slate-50 transition-colors ${
                              !n.is_read ? 'bg-sky-50/50' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  n.severity === 'CRITICAL'
                                    ? 'bg-rose-100 text-rose-800'
                                    : n.severity === 'WARNING'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-sky-100 text-sky-800'
                                }`}
                              >
                                {n.severity}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(n.created_at).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-vnu-navy mt-1">{n.title}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{n.message}</div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                disabled={switching}
                onClick={() => {
                  setRoleMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-colors"
              >
                <UserCircle2 className="w-4 h-4 text-vnu-gold-light shrink-0" />
                <div className="text-left hidden md:block leading-tight">
                  <div className="text-[11px] font-bold text-white max-w-[155px] truncate">
                    {user ? activeRoleOpt?.shortLabel || user.role : 'Khách (Sandbox)'}
                  </div>
                  <div className="text-[10px] text-vnu-gold-light">
                    {switching ? 'Đang chuyển...' : user ? activeRoleOpt?.actorCode : 'Chuyển 7 vai trò'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                    <div className="text-xs font-extrabold text-vnu-navy">Quick Demo Role Switcher (7 RBAC)</div>
                    <div className="text-[11px] text-slate-500">Chuyển vai trò tức thì phục vụ bảo vệ đồ án</div>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    {DEMO_ROLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={async () => {
                          await switchDemoRole(opt.role);
                          setRoleMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          user?.role === opt.role ? 'bg-vnu-navy text-white font-bold' : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <span>{opt.shortLabel}</span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                            user?.role === opt.role ? 'bg-vnu-gold text-vnu-navy border-vnu-gold' : opt.badgeColor
                          }`}
                        >
                          {opt.actorCode}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="p-2 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                    <Link
                      to="/login"
                      className="text-xs font-semibold text-vnu-navy hover:underline flex items-center gap-1"
                    >
                      <LogIn className="w-3.5 h-3.5" /> Form đăng nhập
                    </Link>
                    {user && (
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setRoleMenuOpen(false);
                        }}
                        className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Đăng xuất
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile/Tablet Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20"
              aria-label="Mở menu điều hướng"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Collapsible Navigation */}
        {mobileOpen && (
          <div className="xl:hidden bg-vnu-navy-dark border-t border-white/10 px-4 py-3 grid sm:grid-cols-2 md:grid-cols-4 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between ${
                      isActive ? 'bg-vnu-gold text-vnu-navy' : 'bg-white/5 text-slate-200 hover:bg-white/10'
                    }`
                  }
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  <span className="text-[10px] font-mono opacity-80">{item.badge}</span>
                </NavLink>
              );
            })}
          </div>
        )}
      </header>

      {/* Active Role Info Strip */}
      {user && (
        <div className="no-print bg-white border-b border-slate-200 px-4 py-1.5 text-[11px] text-slate-600">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <div>
              Đang đăng nhập: <strong className="text-vnu-navy">{user.full_name}</strong> ({user.email}) —{' '}
              <span className="font-semibold text-vnu-gold-dark">{user.role_name_vi}</span>
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              Phòng ban: {user.department} • Cloudflare Workers + D1 + R2
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-6">{children}</main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white py-4 px-5 text-xs text-slate-500">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong>Supplier Evaluation DSS & Academic Knowledge Hub</strong> — Trường Quốc tế (VNU-IS) • Nhóm 16 • GVHD:
            TS. Hồ Nguyên Như Ý
          </div>
          <div className="font-mono text-[11px]">
            IEEE 830 / ISO 29148 • Single Source of Truth: G16 - Purchasing management.xlsx
          </div>
        </div>
      </footer>
    </div>
  );
}
