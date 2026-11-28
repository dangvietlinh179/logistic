import type * as echarts from 'echarts';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ShieldAlert
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EChartBox } from '../components/ui/EChartBox';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';

interface DashboardData {
  kpis: {
    active_avl_count: number;
    due_review_30d: number;
    open_capa_count: number;
    pending_approvals_count: number;
    active_cycles_count: number;
  };
  grade_distribution: { A: number; B: number; C: number; D: number };
  avl: Array<{
    id: string;
    supplier_id: string;
    supplier_code: string;
    supplier_name: string;
    industry: string;
    kraljic_class: string;
    latest_score: number;
    current_grade: 'A' | 'B' | 'C' | 'D';
    avl_status: string;
    next_review_date: string | null;
  }>;
  pending_approvals: Array<{
    id: string;
    total_score: number;
    grade: string;
    status: string;
    supplier_name: string;
    cycle_name: string;
  }>;
  sla_breaches: Array<{
    id: string;
    supplier_name: string;
    monitor_month: string;
    lot_acceptance_pct: number;
    otif_pct: number;
    complaint_count: number;
  }>;
  notifications: Array<{
    id: string;
    severity: string;
    title: string;
    message: string;
    link_path: string;
  }>;
}

const GRADE_COLORS: Record<string, string> = {
  A: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  B: 'bg-blue-100 text-blue-800 border-blue-200',
  C: 'bg-amber-100 text-amber-800 border-amber-200',
  D: 'bg-rose-100 text-rose-800 border-rose-200'
};

export function DashboardPage() {
  const { user, switchDemoRole } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    apiFetch<DashboardData>('/api/v1/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const donutOption = useMemo<echarts.EChartsOption>(() => {
    const g = data?.grade_distribution ?? { A: 0, B: 0, C: 0, D: 0 };
    return {
      tooltip: { trigger: 'item', formatter: '{b}: <b>{c} NCC</b> ({d}%)' },
      legend: { bottom: 0, textStyle: { fontSize: 11 } },
      series: [
        {
          name: 'Phân hạng AVL',
          type: 'pie',
          radius: ['46%', '74%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, formatter: '{b}: {c}', fontSize: 11, fontWeight: 'bold' },
          data: [
            { value: g.A, name: 'Hạng A', itemStyle: { color: '#10b981' } },
            { value: g.B, name: 'Hạng B', itemStyle: { color: '#2563eb' } },
            { value: g.C, name: 'Hạng C', itemStyle: { color: '#f59e0b' } },
            { value: g.D, name: 'Hạng D', itemStyle: { color: '#ef4444' } }
          ]
        }
      ]
    };
  }, [data]);

  const filteredAvl = useMemo(() => {
    const list = data?.avl ?? [];
    if (!gradeFilter) return list;
    return list.filter((item) => item.current_grade === gradeFilter);
  }, [data, gradeFilter]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 shadow-xs">
        <Building2 className="w-12 h-12 text-vnu-navy mx-auto" />
        <h1 className="text-xl font-extrabold text-vnu-navy">Dashboard Điều hành &amp; Sổ AVL (UI-02)</h1>
        <p className="text-sm text-slate-600">
          Vui lòng đăng nhập hoặc chọn 1 vai trò demo để xem dữ liệu quản trị Nhà cung cấp doanh nghiệp trên Cloudflare D1.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => switchDemoRole('HEAD_PURCHASING')}
            className="px-4 py-2 rounded-xl bg-vnu-navy text-white text-xs font-bold hover:bg-vnu-navy-light cursor-pointer"
          >
            Vào nhanh: Trưởng phòng Mua hàng
          </button>
          <button
            type="button"
            onClick={() => switchDemoRole('DIRECTOR')}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
          >
            Vào nhanh: Ban Giám đốc (Cấp 3)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
            UI-02 • Trụ cột 1: Executive Dashboard &amp; Approved Vendor List (AVL)
          </span>
          <h1 className="text-xl font-extrabold text-vnu-navy">
            Bảng Điều hành Nhà cung cấp Được phê duyệt (AVL)
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            to="/workflow"
            className="px-3.5 py-2 rounded-xl bg-vnu-navy text-white text-xs font-bold hover:bg-vnu-navy-light inline-flex items-center gap-1.5"
          >
            Quy trình 8 Bước <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/monitoring"
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-vnu-navy text-xs font-bold hover:bg-slate-50"
          >
            Giám sát Bước 8 &amp; CAPA
          </Link>
        </div>
      </div>

      {/* 4 KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>NCC trong sổ AVL</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-vnu-navy font-mono mt-2">
            {data?.kpis.active_avl_count ?? '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Đạt Hạng A, B hoặc C (có điều kiện)</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Tái đánh giá (≤ 30 ngày)</span>
            <CalendarClock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-blue-700 font-mono mt-2">
            {data?.kpis.due_review_30d ?? '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Theo dõi tự động qua Cloudflare Cron</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Kế hoạch CAPA đang mở</span>
            <ShieldAlert className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-amber-700 font-mono mt-2">
            {data?.kpis.open_capa_count ?? '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">NCC Hạng C cần khắc phục ≤ 6 tháng</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Phiếu điểm chờ duyệt</span>
            <ClipboardCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-extrabold text-purple-700 font-mono mt-2">
            {data?.kpis.pending_approvals_count ?? '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Quy trình ký tuần tự 3 cấp (SoD)</div>
        </div>
      </div>

      {/* DONUT CHART + AVL TABLE */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-vnu-navy">Cơ cấu Hạng A / B / C / D</h2>
            {gradeFilter && (
              <button
                type="button"
                onClick={() => setGradeFilter(null)}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Bỏ lọc ({gradeFilter})
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500">Nhấp vào từng phân khúc biểu đồ để lọc bảng AVL bên cạnh.</p>
          <EChartBox
            option={donutOption}
            height={250}
            onChartClick={(params) => {
              const name = String(params.name || '');
              const letter = name.replace('Hạng ', '').trim();
              setGradeFilter((prev) => (prev === letter ? null : letter));
            }}
          />
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-vnu-navy">
              Sổ Danh sách Nhà cung cấp Được phê duyệt — AVL ({filteredAvl.length})
            </h2>
            {loading && <span className="text-xs text-slate-400">Đang tải...</span>}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-vnu-navy text-white">
                  <th className="p-2.5 text-left">Mã NCC</th>
                  <th className="p-2.5 text-left">Tên Nhà cung cấp</th>
                  <th className="p-2.5 text-center">Kraljic</th>
                  <th className="p-2.5 text-right">Điểm (/100)</th>
                  <th className="p-2.5 text-center">Hạng</th>
                  <th className="p-2.5 text-left">Trạng thái AVL</th>
                  <th className="p-2.5 text-center">Tái đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAvl.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-vnu-navy">{row.supplier_code}</td>
                    <td className="p-2.5">
                      <div className="font-bold text-slate-900">{row.supplier_name}</div>
                      <div className="text-[11px] text-slate-500">{row.industry}</div>
                    </td>
                    <td className="p-2.5 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {row.kraljic_class}
                      </span>
                    </td>
                    <td className="p-2.5 text-right font-mono font-extrabold text-vnu-navy">
                      {row.latest_score.toFixed(2)}
                    </td>
                    <td className="p-2.5 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-xs font-extrabold ${
                          GRADE_COLORS[row.current_grade] || ''
                        }`}
                      >
                        Hạng {row.current_grade}
                      </span>
                    </td>
                    <td className="p-2.5 font-mono text-[11px] text-slate-700">{row.avl_status}</td>
                    <td className="p-2.5 text-center font-mono text-slate-600">{row.next_review_date ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ALERTS & SLA DEGRADATION */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-vnu-navy flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" /> Cảnh báo Suy giảm SLA (Bước 8)
          </h2>
          {data?.sla_breaches && data.sla_breaches.length > 0 ? (
            <div className="space-y-2">
              {data.sla_breaches.map((b) => (
                <div key={b.id} className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                  <div className="flex justify-between font-bold text-rose-900">
                    <span>{b.supplier_name}</span>
                    <span className="font-mono">{b.monitor_month.slice(0, 7)}</span>
                  </div>
                  <div className="text-rose-800 font-mono mt-1">
                    QA đạt: {b.lot_acceptance_pct}% • OTIF: {b.otif_pct}% • Khiếu nại: {b.complaint_count}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">Không có cảnh báo suy giảm SLA.</p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-vnu-navy flex items-center gap-2">
            <Bell className="w-4 h-4 text-vnu-gold-dark" /> Thông báo &amp; Việc cần xử lý
          </h2>
          <div className="space-y-2">
            {(data?.notifications ?? []).slice(0, 5).map((n) => (
              <Link
                key={n.id}
                to={n.link_path || '/workflow'}
                className="block p-3 rounded-xl bg-slate-50 hover:bg-blue-50/60 border border-slate-200 transition text-xs"
              >
                <div className="font-bold text-vnu-navy">{n.title}</div>
                <p className="text-slate-600 mt-0.5">{n.message}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
