import type * as echarts from 'echarts';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Plus,
  Upload
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { EChartBox } from '../components/ui/EChartBox';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';

interface MonitoringLog {
  id: string;
  monitor_month: string;
  lot_acceptance_pct: number;
  otif_pct: number;
  complaint_count: number;
  sla_alert: number;
  note: string | null;
}

interface CapaPlan {
  id: string;
  supplier_id: string;
  supplier_name: string;
  supplier_code: string;
  weak_criteria_json: string;
  action_items_json: string;
  due_date: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'SUBMITTED' | 'VERIFIED_CLOSED' | 'OVERDUE';
  supplier_response_note: string | null;
  evidence_file_name: string | null;
}

export function MonitoringCapaPage() {
  const { user, switchDemoRole } = useAuth();
  const [suppliers, setSuppliers] = useState<Array<{ id: string; name: string; supplier_code: string }>>([]);
  const [selectedSupId, setSelectedSupId] = useState('');
  const [logs, setLogs] = useState<MonitoringLog[]>([]);
  const [capas, setCapas] = useState<CapaPlan[]>([]);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // KPI log form
  const [month, setMonth] = useState('2026-12');
  const [lotPct, setLotPct] = useState(96.5);
  const [otifPct, setOtifPct] = useState(94.0);
  const [complaints, setComplaints] = useState(0);
  const [note, setNote] = useState('');

  // Supplier CAPA evidence upload
  const [capaNote, setCapaNote] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    if (!user) return;
    const [supRes, capaRes] = await Promise.all([
      apiFetch<{ suppliers: Array<{ id: string; name: string; supplier_code: string }> }>('/api/v1/suppliers'),
      apiFetch<{ capa_plans: CapaPlan[] }>('/api/v1/capa')
    ]);
    setSuppliers(supRes.suppliers || []);
    setCapas(capaRes.capa_plans || []);
    if (!selectedSupId && supRes.suppliers.length > 0) {
      setSelectedSupId(supRes.suppliers[0].id);
    }
  }, [user, selectedSupId]);

  useEffect(() => {
    loadData().catch(() => {});
  }, [loadData]);

  useEffect(() => {
    if (!selectedSupId || !user) return;
    apiFetch<{ logs: MonitoringLog[] }>(`/api/v1/suppliers/${selectedSupId}/monitoring`)
      .then((res) => setLogs(res.logs || []))
      .catch(() => {});
  }, [selectedSupId, user]);

  const handleRecordKpi = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSupId) return;
    setNotice(null);
    try {
      const res = await apiFetch<{ sla_alert: boolean }>(`/api/v1/suppliers/${selectedSupId}/monitoring`, {
        method: 'POST',
        body: JSON.stringify({
          monitor_month: month,
          lot_acceptance_pct: lotPct,
          otif_pct: otifPct,
          complaint_count: complaints,
          note
        })
      });
      setNotice({
        type: res.sla_alert ? 'err' : 'ok',
        text: res.sla_alert
          ? `Đã lưu KPI tháng ${month} — CẢNH BÁO SUY GIẢM SLA (QA < 95% hoặc OTIF < 90% hoặc >= 3 khiếu nại)!`
          : `Đã ghi nhận KPI tháng ${month} đạt chuẩn SLA.`
      });
      const updated = await apiFetch<{ logs: MonitoringLog[] }>(`/api/v1/suppliers/${selectedSupId}/monitoring`);
      setLogs(updated.logs || []);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi ghi nhận KPI.' });
    }
  };

  const handleUploadCapaEvidence = async (capaId: string, file: File) => {
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('note', capaNote[capaId] || 'Nhà cung cấp nộp minh chứng khắc phục CAPA');
      await apiFetch(`/api/v1/capa/${capaId}/evidence`, { method: 'POST', body: fd });
      setNotice({ type: 'ok', text: `Đã nộp minh chứng CAPA "${file.name}" lên Cloudflare R2 (trạng thái → SUBMITTED).` });
      loadData();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Nộp minh chứng thất bại.' });
    }
  };

  const handleUpdateCapaStatus = async (capaId: string, status: string) => {
    setNotice(null);
    try {
      await apiFetch(`/api/v1/capa/${capaId}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setNotice({ type: 'ok', text: `Đã cập nhật trạng thái CAPA → ${status}.` });
      loadData();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Cập nhật CAPA thất bại.' });
    }
  };

  const kpiChartOption = useMemo<echarts.EChartsOption>(() => {
    return {
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0, textStyle: { fontSize: 11 } },
      grid: { left: 46, right: 20, top: 24, bottom: 40 },
      xAxis: { type: 'category', data: logs.map((l) => l.monitor_month.slice(0, 7)) },
      yAxis: { type: 'value', min: 75, max: 100, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: 'QA Lot Acceptance (%)',
          type: 'line',
          smooth: true,
          data: logs.map((l) => l.lot_acceptance_pct),
          itemStyle: { color: '#0C234B' },
          markLine: { silent: true, data: [{ yAxis: 95, name: 'SLA QA 95%' }], lineStyle: { color: '#ef4444', type: 'dashed' } }
        },
        {
          name: 'OTIF (%)',
          type: 'line',
          smooth: true,
          data: logs.map((l) => l.otif_pct),
          itemStyle: { color: '#10b981' },
          markLine: { silent: true, data: [{ yAxis: 90, name: 'SLA OTIF 90%' }], lineStyle: { color: '#f59e0b', type: 'dashed' } }
        }
      ]
    };
  }, [logs]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <Activity className="w-12 h-12 text-vnu-navy mx-auto" />
        <h1 className="text-xl font-extrabold text-vnu-navy">Giám sát Định kỳ Bước 8, CAPA &amp; Cổng Nhà cung cấp</h1>
        <p className="text-sm text-slate-600">Chọn vai trò nội bộ hoặc Cổng Nhà cung cấp (`ACT-07`) để trải nghiệm:</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => switchDemoRole('PURCHASING_LEGAL')} className="px-4 py-2 rounded-xl bg-vnu-navy text-white text-xs font-bold cursor-pointer">
            QA / Mua hàng (Ghi nhận KPI &amp; Duyệt CAPA)
          </button>
          <button type="button" onClick={() => switchDemoRole('SUPPLIER')} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">
            Nhà cung cấp ACT-07 (Cổng nộp minh chứng CAPA)
          </button>
        </div>
      </div>
    );
  }

  const isSupplier = user.role === 'SUPPLIER';

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
            Bước 8 • {isSupplier ? 'Cổng Nhà cung cấp Đối tác (ACT-07)' : 'Giám sát KPI Hàng tháng & Quản trị CAPA'}
          </span>
          <h1 className="text-xl font-extrabold text-vnu-navy">
            {isSupplier ? `Cổng Đối tác: ${user.full_name}` : 'Theo dõi SLA Định kỳ & Kế hoạch Khắc phục CAPA'}
          </h1>
        </div>
        <select
          value={selectedSupId}
          onChange={(e) => setSelectedSupId(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
        >
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.supplier_code} — {s.name}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 ${
            notice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {notice.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* KPI TREND CHART + INPUT FORM */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className={`${isSupplier ? 'lg:col-span-12' : 'lg:col-span-7'} bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3`}>
          <h2 className="text-sm font-bold text-vnu-navy">Biểu đồ Diễn biến KPI Hàng tháng (QA % &amp; OTIF %)</h2>
          <EChartBox option={kpiChartOption} height={260} />
        </div>

        {!isSupplier && (
          <form onSubmit={handleRecordKpi} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-vnu-navy flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-vnu-gold-dark" /> Ghi nhận KPI Tháng mới
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tháng (YYYY-MM)</label>
                <input type="month" required value={month} onChange={(e) => setMonth(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Số khiếu nại</label>
                <input type="number" min={0} value={complaints} onChange={(e) => setComplaints(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tỷ lệ lô đạt QA (%)</label>
                <input type="number" step="0.1" min={0} max={100} value={lotPct} onChange={(e) => setLotPct(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tỷ lệ OTIF (%)</label>
                <input type="number" step="0.1" min={0} max={100} value={otifPct} onChange={(e) => setOtifPct(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </div>
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú chất lượng / giao nhận..."
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-vnu-navy hover:bg-vnu-navy-light text-white text-xs font-bold cursor-pointer"
            >
              Lưu KPI &amp; Kiểm tra Ngưỡng SLA
            </button>
          </form>
        )}
      </div>

      {/* CAPA TRACKER & SUPPLIER PORTAL */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-vnu-navy flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-amber-600" /> Kế hoạch Khắc phục &amp; Phòng ngừa — CAPA ({capas.length})
        </h2>

        {capas.length === 0 ? (
          <p className="text-xs text-slate-500">Không có kế hoạch CAPA nào.</p>
        ) : (
          <div className="space-y-4">
            {capas.map((cp) => {
              const actions = JSON.parse(cp.action_items_json || '[]') as Array<{
                id: string;
                criterion: string;
                action: string;
                owner: string;
                due: string;
              }>;
              return (
                <div key={cp.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-sm text-vnu-navy">
                        {cp.supplier_name} <span className="font-mono text-xs text-slate-500">({cp.supplier_code})</span>
                      </div>
                      <div className="text-xs text-slate-600">Hạn hoàn thành CAPA: <strong className="font-mono">{cp.due_date}</strong></div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        cp.status === 'VERIFIED_CLOSED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : cp.status === 'OVERDUE'
                            ? 'bg-rose-100 text-rose-800'
                            : cp.status === 'SUBMITTED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {cp.status}
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-xs">
                    {actions.map((a) => (
                      <li key={a.id} className="p-2 rounded-lg bg-white border border-slate-200 flex flex-wrap justify-between gap-2">
                        <span>
                          <strong className="font-mono text-vnu-navy mr-1.5">[{a.criterion}]</strong>
                          {a.action}
                        </span>
                        <span className="text-slate-500 font-mono text-[11px]">
                          {a.owner} • Hạn {a.due}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {cp.evidence_file_name && (
                    <div className="text-xs text-blue-800 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                      Minh chứng đã nộp lên R2: <strong>{cp.evidence_file_name}</strong>
                      {cp.supplier_response_note && <span> — "{cp.supplier_response_note}"</span>}
                    </div>
                  )}

                  {/* Actions by role */}
                  {cp.status !== 'VERIFIED_CLOSED' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={capaNote[cp.id] || ''}
                          onChange={(e) => setCapaNote((p) => ({ ...p, [cp.id]: e.target.value }))}
                          placeholder="Ghi chú khắc phục của NCC..."
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs w-56"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-vnu-navy text-white text-xs font-bold cursor-pointer hover:bg-vnu-navy-light">
                          <Upload className="w-3.5 h-3.5" /> Nộp minh chứng CAPA (R2)
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadCapaEvidence(cp.id, f);
                            }}
                          />
                        </label>
                      </div>

                      {!isSupplier && (
                        <button
                          type="button"
                          onClick={() => handleUpdateCapaStatus(cp.id, 'VERIFIED_CLOSED')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Xác minh &amp; Đóng CAPA (VERIFIED_CLOSED)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
