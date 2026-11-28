import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';

interface AuditRow {
  id: number;
  actor_email: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  payload_diff: string;
  prev_hash: string;
  record_hash: string;
  created_at: string;
}

export function AuditAdminPage() {
  const { user, switchDemoRole } = useAuth();
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [verifyReport, setVerifyReport] = useState<{
    valid: boolean;
    total_records: number;
    broken_at_id: number | null;
    message: string;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);

  const loadLogs = useCallback(async () => {
    if (!user || !['LECTURER_ADMIN', 'HEAD_PURCHASING', 'DIRECTOR'].includes(user.role)) return;
    const res = await apiFetch<{ audit_logs: AuditRow[] }>('/api/v1/audit-logs?limit=60');
    setLogs(res.audit_logs || []);
  }, [user]);

  useEffect(() => {
    loadLogs().catch(() => {});
  }, [loadLogs]);

  const handleVerifyChain = async () => {
    setVerifying(true);
    try {
      const res = await apiFetch<NonNullable<typeof verifyReport>>('/api/v1/audit-logs/verify');
      setVerifyReport(res);
    } finally {
      setVerifying(false);
    }
  };

  if (!user || !['LECTURER_ADMIN', 'HEAD_PURCHASING', 'DIRECTOR'].includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <ShieldCheck className="w-12 h-12 text-vnu-navy mx-auto" />
        <h1 className="text-xl font-extrabold text-vnu-navy">Nhật ký Kiểm toán Bất biến (NFR-08)</h1>
        <p className="text-sm text-slate-600">
          Chỉ <strong>Giảng viên / Admin</strong>, <strong>Trưởng phòng Mua hàng</strong> hoặc <strong>Ban Giám đốc</strong> được phép kiểm định Audit Trail.
        </p>
        <button
          type="button"
          onClick={() => switchDemoRole('LECTURER_ADMIN')}
          className="px-4 py-2 rounded-xl bg-vnu-navy text-white text-xs font-bold cursor-pointer"
        >
          Chuyển sang: Giảng viên / Admin (ACT-01)
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
            NFR-08 • Append-Only SHA-256 Hash-Chained Audit Trail
          </span>
          <h1 className="text-xl font-extrabold text-vnu-navy">Nhật ký Kiểm toán &amp; Kiểm định Chuỗi Băm</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-vnu-navy cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Tải lại
          </button>
          <button
            type="button"
            disabled={verifying}
            onClick={handleVerifyChain}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            {verifying ? 'Đang kiểm định...' : 'Kiểm định Toàn vẹn Chuỗi SHA-256'}
          </button>
        </div>
      </div>

      {verifyReport && (
        <div
          className={`p-4 rounded-2xl border-2 flex items-center gap-3 text-sm font-bold ${
            verifyReport.valid
              ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
              : 'bg-rose-50 border-rose-400 text-rose-900'
          }`}
        >
          {verifyReport.valid ? <CheckCircle2 className="w-6 h-6 text-emerald-600" /> : <AlertTriangle className="w-6 h-6 text-rose-600" />}
          <span>{verifyReport.message}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-vnu-navy text-white">
              <th className="p-2.5 text-center">#</th>
              <th className="p-2.5 text-left">Thời gian</th>
              <th className="p-2.5 text-left">Tác nhân (RBAC)</th>
              <th className="p-2.5 text-left">Hành động</th>
              <th className="p-2.5 text-left">Thực thể</th>
              <th className="p-2.5 text-left">SHA-256 Record Hash</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  Chưa có bản ghi kiểm toán nào — hãy thực hiện 1 thao tác (đăng nhập, sàng lọc, khóa AHP, ký duyệt) để ghi nhận vào chuỗi băm.
                </td>
              </tr>
            ) : (
              logs.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="p-2.5 text-center font-mono font-bold">{row.id}</td>
                  <td className="p-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {new Date(row.created_at).toLocaleString('vi-VN')}
                  </td>
                  <td className="p-2.5">
                    <div className="font-semibold text-vnu-navy">{row.actor_email}</div>
                    <div className="text-[10px] font-mono text-slate-500">{row.actor_role}</div>
                  </td>
                  <td className="p-2.5 font-mono font-bold text-blue-800">{row.action}</td>
                  <td className="p-2.5 font-mono text-[11px] text-slate-600">
                    {row.entity_type}: {row.entity_id.slice(0, 14)}
                  </td>
                  <td className="p-2.5 font-mono text-[10px] text-emerald-800 max-w-xs truncate" title={row.record_hash}>
                    {row.record_hash}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
