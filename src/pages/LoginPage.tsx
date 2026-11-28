import { KeyRound, LogIn, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEMO_ROLE_OPTIONS, useAuth } from '../lib/auth';

export function LoginPage() {
  const { login, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('head.purchasing@company.vn');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid md:grid-cols-12 gap-6 py-4">
      <div className="md:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <img src="/assets/vnu-is-logo.jpg" alt="VNU-IS" className="w-11 h-11 object-contain" />
          <div>
            <h1 className="text-lg font-extrabold text-vnu-navy">Đăng nhập Hệ thống</h1>
            <p className="text-xs text-slate-500">Xác thực JWT + RBAC 7 vai trò (NFR-06/07)</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email tài khoản</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-vnu-navy/30"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-vnu-navy/30"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-vnu-navy hover:bg-vnu-navy-light text-white font-bold text-sm transition cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'Đang xác thực...' : 'Đăng nhập'}
          </button>
        </form>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-vnu-gold-dark shrink-0" />
          <span>
            Mật khẩu mặc định của tất cả tài khoản mẫu là <code className="font-mono font-bold text-vnu-navy">demo1234</code>.
          </span>
        </div>
      </div>

      {/* 7 Quick Demo Role Cards */}
      <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-vnu-gold-dark" />
          <div>
            <h2 className="text-base font-extrabold text-vnu-navy">Đăng nhập nhanh 7 Vai trò Thuyết trình (RBAC)</h2>
            <p className="text-xs text-slate-500">
              Nhấn trực tiếp để kiểm thử phân quyền &amp; Separation of Duties (`TC-01`, `TC-02`, `TC-12`, `TC-13`).
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5">
          {DEMO_ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.role}
              type="button"
              onClick={async () => {
                await switchDemoRole(opt.role);
                navigate(opt.role === 'SUPPLIER' ? '/monitoring' : opt.role === 'STUDENT_SANDBOX' ? '/simulation' : '/dashboard');
              }}
              className="text-left p-3 rounded-xl border border-slate-200 hover:border-vnu-navy hover:bg-blue-50/40 transition cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${opt.badgeColor}`}>
                  {opt.actorCode}
                </span>
                <span className="text-xs font-bold text-vnu-navy">{opt.shortLabel}</span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-1 truncate">{opt.email}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
