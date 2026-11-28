import type * as echarts from 'echarts';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  Upload
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_CRITERIA_GROUPS,
  DEMO_1_AHP_CRITERIA,
  DEMO_1_AHP_UPPER_TRIANGLE,
  GENERAL_SUB_CRITERIA,
  SAATY_SCALE_OPTIONS
} from '../../shared/constants';
import { calculateAhp } from '../../shared/math/ahp';
import { calculateSubCriteriaWeights } from '../../shared/math/scorecard';
import type { AhpCriterion, ParsedWorkbookSummary, WeightSourceMode } from '../../shared/types';
import { EChartBox } from '../components/ui/EChartBox';
import { KatexMath } from '../components/ui/KatexMath';
import { apiFetch, downloadExcelFile } from '../lib/api';
import { useAuth } from '../lib/auth';

interface ExpertDraft {
  expert_id: string;
  expert_name: string;
  upper_triangle: Record<string, number>;
}

interface CycleItem {
  id: string;
  name: string;
  status: string;
  is_sandbox: number;
}

export function AhpWeightsPage() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [criteria, setCriteria] = useState<AhpCriterion[]>(DEMO_1_AHP_CRITERIA);
  const [experts, setExperts] = useState<ExpertDraft[]>([
    {
      expert_id: 'expert-1',
      expert_name: 'Chuyên gia #1 (Sheet 1 Gốc)',
      upper_triangle: { ...DEMO_1_AHP_UPPER_TRIANGLE }
    }
  ]);
  const [activeExpertIdx, setActiveExpertIdx] = useState(0);
  const [weightMode, setWeightMode] = useState<WeightSourceMode>(1);
  const [customLocals, setCustomLocals] = useState<Record<string, number>>(() =>
    Object.fromEntries(GENERAL_SUB_CRITERIA.map((s) => [s.code, s.local_weight]))
  );

  // Optional production cycle binding
  const [cycles, setCycles] = useState<CycleItem[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>('');
  const [lockedSessionId, setLockedSessionId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ cycles: CycleItem[] }>('/api/v1/cycles')
      .then((res) => setCycles(res.cycles || []))
      .catch(() => {});
  }, [user]);

  const ahpResult = useMemo(() => {
    try {
      return calculateAhp({ criteria, expert_matrices: experts });
    } catch {
      return null;
    }
  }, [criteria, experts]);

  const ahpGroupMap = useMemo(() => {
    if (!ahpResult || ahpResult.n_criteria !== 6) return undefined;
    return Object.fromEntries(
      DEFAULT_CRITERIA_GROUPS.map((g, idx) => [g.code, ahpResult.weights_vector[idx]])
    );
  }, [ahpResult]);

  const subWeightsResult = useMemo(() => {
    try {
      return calculateSubCriteriaWeights({
        mode: weightMode,
        ahp_group_weights: ahpGroupMap,
        custom_local_weights: weightMode === 3 ? customLocals : undefined
      });
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [weightMode, ahpGroupMap, customLocals]);

  const inconsistentPairSet = useMemo(() => {
    const s = new Set<string>();
    if (ahpResult && !ahpResult.is_consistent) {
      for (const h of ahpResult.inconsistent_pairs_hint) s.add(`${h.i}-${h.j}`);
    }
    return s;
  }, [ahpResult]);

  const updateCell = (i: number, j: number, val: number) => {
    const key = `${criteria[i].code}-${criteria[j].code}`;
    setExperts((prev) =>
      prev.map((ex, idx) =>
        idx === activeExpertIdx
          ? { ...ex, upper_triangle: { ...ex.upper_triangle, [key]: val } }
          : ex
      )
    );
    setLockedSessionId(null);
  };

  const loadDemo1 = () => {
    setCriteria(DEMO_1_AHP_CRITERIA);
    setExperts([
      {
        expert_id: 'expert-1',
        expert_name: 'Hội đồng Nhóm 16 (Sheet 1 AHP_CR)',
        upper_triangle: { ...DEMO_1_AHP_UPPER_TRIANGLE }
      }
    ]);
    setActiveExpertIdx(0);
    setWeightMode(2);
    setNotice({ type: 'ok', text: 'Đã nạp Demo 1 chuẩn Sheet 1 (AHP_CR): CR = 0.22% < 10% (CONSISTENT), bật công tắc B3 = 2.' });
  };

  const loadInconsistentTc05 = () => {
    setCriteria(DEMO_1_AHP_CRITERIA);
    setExperts([
      {
        expert_id: 'tc05',
        expert_name: 'Kịch bản mâu thuẫn TC-05',
        upper_triangle: {
          ...DEMO_1_AHP_UPPER_TRIANGLE,
          'C1-C2': 5,
          'C2-C3': 5,
          'C1-C3': 0.2
        }
      }
    ]);
    setActiveExpertIdx(0);
    setNotice({
      type: 'err',
      text: 'Đã nạp ma trận mâu thuẫn TC-05 (C1-C2=5, C2-C3=5, C1-C3=1/5): CR = 29.24% >= 10% — nút Khóa Trọng số bị chặn!'
    });
  };

  const loadEdgeN2 = () => {
    setCriteria([
      { code: 'C1', name: 'Quality' },
      { code: 'C2', name: 'Delivery' }
    ]);
    setExperts([
      { expert_id: 'edge-n2', expert_name: 'Kiểm thử biên n = 2 (TC-04)', upper_triangle: { 'C1-C2': 3 } }
    ]);
    setActiveExpertIdx(0);
    setNotice({ type: 'ok', text: 'Đã nạp trường hợp biên n = 2 (RI = 0.00): xử lý an toàn trả CR = 0.0000 (CONSISTENT).' });
  };

  const addExpert = () => {
    if (experts.length >= 5) return;
    const base = { ...experts[0].upper_triangle };
    setExperts((prev) => [
      ...prev,
      {
        expert_id: `expert-${prev.length + 1}`,
        expert_name: `Chuyên gia #${prev.length + 1}`,
        upper_triangle: base
      }
    ]);
    setActiveExpertIdx(experts.length);
  };

  const removeExpert = (idx: number) => {
    if (experts.length <= 1) return;
    setExperts((prev) => prev.filter((_, i) => i !== idx));
    setActiveExpertIdx(0);
  };

  const handleSaveAndLockToCycle = async () => {
    if (!selectedCycleId || !ahpResult) return;
    setBusy(true);
    setNotice(null);
    try {
      const calcRes = await apiFetch<{ ahp_session_id: string }>(`/api/v1/cycles/${selectedCycleId}/ahp/calculate`, {
        method: 'POST',
        body: JSON.stringify({ criteria, expert_matrices: experts })
      });
      await apiFetch(`/api/v1/cycles/${selectedCycleId}/ahp/lock`, {
        method: 'POST',
        body: JSON.stringify({ ahp_session_id: calcRes.ahp_session_id })
      });
      await apiFetch(`/api/v1/cycles/${selectedCycleId}/weights/mode`, {
        method: 'PATCH',
        body: JSON.stringify({
          weight_source_mode: weightMode,
          custom_local_weights: weightMode === 3 ? customLocals : undefined
        })
      });
      setLockedSessionId(calcRes.ahp_session_id);
      setNotice({
        type: 'ok',
        text: `Đã lưu, khóa trọng số AHP (CR = ${ahpResult.cr_pct}%) và đồng bộ cấu hình B3 = ${weightMode} sang Bước 6 của kỳ đánh giá!`
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Không thể lưu/khóa AHP.' });
    } finally {
      setBusy(false);
    }
  };

  const handleImportExcel = async (file: File) => {
    setBusy(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch<ParsedWorkbookSummary>('/api/v1/workbooks/import', {
        method: 'POST',
        body: fd
      });
      if (res.ahp) {
        setCriteria(res.ahp.criteria);
        setExperts([
          {
            expert_id: 'excel-import',
            expert_name: `Import từ ${file.name}`,
            upper_triangle: res.ahp.upper_triangle
          }
        ]);
        setActiveExpertIdx(0);
      }
      if (res.sub_criteria) {
        setWeightMode(res.sub_criteria.weight_source_mode);
      }
      setNotice({
        type: 'ok',
        text: `Import thành công "${file.name}" (${res.detected_sheets.join(', ')}) — CR = ${((res.parsed_summary.ahp_cr ?? 0) * 100).toFixed(2)}%, B3 = ${res.parsed_summary.subcriteria_switch_b3 ?? 1}.`
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi đọc tệp Excel.' });
    } finally {
      setBusy(false);
    }
  };

  const handleExportExcel = async () => {
    setBusy(true);
    try {
      await downloadExcelFile('/api/v1/workbooks/export', 'G16_AHP_SubCriteria_LiveFormulas.xlsx', {
        ahpCriteria: criteria,
        ahpUpperTriangle: experts[0]?.upper_triangle,
        weightSourceMode: weightMode,
        customLocalWeights: weightMode === 3 ? customLocals : undefined
      });
      setNotice({ type: 'ok', text: 'Đã xuất tệp .xlsx bảo toàn toàn bộ công thức sống Excel (AHP_CR, SubCriteria_Weights, TOPSIS_Example).' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi xuất Excel.' });
    } finally {
      setBusy(false);
    }
  };

  // ECharts CR Semicircle Gauge
  const gaugeOption = useMemo<echarts.EChartsOption>(() => {
    const crPct = ahpResult ? Number((ahpResult.cr * 100).toFixed(2)) : 0;
    const cappedVal = Math.min(35, crPct);
    return {
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          min: 0,
          max: 35,
          radius: '96%',
          center: ['50%', '72%'],
          axisLine: {
            lineStyle: {
              width: 18,
              color: [
                [10 / 35, '#10b981'],
                [1, '#ef4444']
              ]
            }
          },
          pointer: { length: '62%', width: 5, itemStyle: { color: '#0C234B' } },
          axisTick: { show: false },
          splitLine: { length: 8, lineStyle: { color: '#fff', width: 2 } },
          axisLabel: {
            distance: 14,
            fontSize: 10,
            formatter: (v: number) => (v === 0 || v === 10 || v === 35 ? `${v}%` : '')
          },
          title: { offsetCenter: [0, '18%'], fontSize: 11, color: '#64748b' },
          detail: {
            valueAnimation: true,
            offsetCenter: [0, '-12%'],
            fontSize: 22,
            fontWeight: 'bold',
            color: crPct < 10 ? '#059669' : '#dc2626',
            formatter: () => `${crPct.toFixed(2)}%`
          },
          data: [{ value: cappedVal, name: crPct < 10 ? 'CONSISTENT (CR < 10%)' : 'INCONSISTENT (≥ 10%)' }]
        }
      ]
    };
  }, [ahpResult]);

  const weightsChartOption = useMemo<echarts.EChartsOption>(() => {
    const pws = ahpResult?.priority_weights ?? [];
    return {
      tooltip: { trigger: 'axis' },
      grid: { left: 10, right: 20, top: 12, bottom: 20, containLabel: true },
      xAxis: { type: 'value', max: 50, axisLabel: { formatter: '{value}%' } },
      yAxis: { type: 'category', inverse: true, data: pws.map((p) => `${p.code} ${p.name}`) },
      series: [
        {
          type: 'bar',
          barWidth: '58%',
          data: pws.map((p) => ({
            value: Number((p.weight * 100).toFixed(2)),
            itemStyle: { color: '#0C234B', borderRadius: [0, 6, 6, 0] }
          })),
          label: { show: true, position: 'right', formatter: '{c}%', fontWeight: 'bold', fontSize: 11 }
        }
      ]
    };
  }, [ahpResult]);

  const activeExpert = experts[activeExpertIdx] ?? experts[0];

  return (
    <div className="space-y-6">
      {/* HEADER + TOOLBAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
            UI-04 • Bước 4: Thiết lập Trọng số AHP & Sheet 2 SubCriteria_Weights
          </div>
          <h1 className="text-xl font-extrabold text-vnu-navy mt-0.5">
            Ma trận So sánh Cặp AHP (Saaty 1–9), Kiểm định CR & Công tắc B3
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadDemo1}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-vnu-gold text-vnu-navy font-bold text-xs hover:bg-amber-400 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Nạp Demo 1 (0.22%)
          </button>
          <button
            type="button"
            onClick={loadInconsistentTc05}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-xs hover:bg-rose-100 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Thử Mâu thuẫn (TC-05)
          </button>
          <button
            type="button"
            onClick={loadEdgeN2}
            className="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 cursor-pointer"
          >
            Biên n=2 (TC-04)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportExcel(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Import .xlsx
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export .xlsx
          </button>
        </div>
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

      {/* BLOCK A + B: AHP MATRIX & CR GAUGE */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* BLOCK A: Pairwise Matrix (Excel Color Conventions!) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-vnu-navy">
                Khối A: Ma trận So sánh Cặp AHP ({criteria.length}×{criteria.length}) — Quy ước Màu Excel
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                <span className="inline-block px-1.5 py-0.5 rounded bg-excel-input-bg text-excel-input-text font-mono font-bold mr-1">
                  Vàng / Chữ xanh
                </span>
                = Ô nhập tam giác trên (Saaty 1/9..9) • Tam giác dưới tự động tính nghịch đảo <KatexMath formula="a_{ji} = 1/a_{ij}" />.
              </p>
            </div>

            {/* Multi-Expert Tabs (Geometric Mean K >= 1) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {experts.map((ex, idx) => (
                <div key={ex.expert_id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => setActiveExpertIdx(idx)}
                    className={`px-2.5 py-1 rounded-l-lg text-xs font-semibold cursor-pointer ${
                      idx === activeExpertIdx ? 'bg-vnu-navy text-white' : 'bg-slate-100 text-slate-600'
                    } ${experts.length === 1 ? 'rounded-r-lg' : ''}`}
                  >
                    CG #{idx + 1}
                  </button>
                  {experts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExpert(idx)}
                      className="px-1.5 py-1 rounded-r-lg bg-slate-200 hover:bg-rose-100 text-slate-600 hover:text-rose-700 cursor-pointer"
                      title="Xóa chuyên gia"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              {experts.length < 5 && (
                <button
                  type="button"
                  onClick={addExpert}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-slate-300 text-xs font-semibold text-vnu-navy hover:bg-slate-50 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Thêm Chuyên gia (K={experts.length})
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse font-mono">
              <thead>
                <tr className="bg-vnu-navy text-white">
                  <th className="p-2.5 text-left font-sans">Tiêu chí</th>
                  {criteria.map((c) => (
                    <th key={c.code} className="p-2 text-center w-20">
                      {c.code}
                    </th>
                  ))}
                  <th className="p-2 text-center bg-emerald-800 w-24">Trọng số w_i</th>
                </tr>
              </thead>
              <tbody>
                {criteria.map((rowC, i) => (
                  <tr key={rowC.code} className="border-b border-slate-200">
                    <td className="p-2 font-sans font-semibold text-vnu-navy whitespace-nowrap">
                      {rowC.code} {rowC.name}
                    </td>
                    {criteria.map((colC, j) => {
                      const key = `${rowC.code}-${colC.code}`;
                      if (i === j) {
                        return (
                          <td key={colC.code} className="p-1.5 text-center bg-slate-100 text-slate-500 border border-slate-200">
                            1.00
                          </td>
                        );
                      }
                      if (i < j) {
                        const currentVal = activeExpert?.upper_triangle[key] ?? 1;
                        const isFlagged = inconsistentPairSet.has(`${i}-${j}`);
                        return (
                          <td
                            key={colC.code}
                            className={`p-1 border ${
                              isFlagged
                                ? 'bg-rose-100 border-rose-500 ring-2 ring-rose-400 animate-pulse'
                                : 'bg-excel-input-bg border-amber-300/70'
                            }`}
                          >
                            <select
                              value={String(currentVal)}
                              onChange={(e) => updateCell(i, j, Number(e.target.value))}
                              className="w-full bg-transparent text-center font-bold text-excel-input-text focus:outline-none cursor-pointer"
                            >
                              {SAATY_SCALE_OPTIONS.map((opt) => (
                                <option key={opt.label} value={String(opt.value)}>
                                  {opt.label}
                                </option>
                              ))}
                              {!SAATY_SCALE_OPTIONS.some((o) => Math.abs(o.value - currentVal) < 1e-4) && (
                                <option value={String(currentVal)}>{currentVal.toFixed(2)}</option>
                              )}
                            </select>
                          </td>
                        );
                      }
                      const recipVal = ahpResult ? ahpResult.consensus_matrix[i][j] : 1;
                      return (
                        <td key={colC.code} className="p-1.5 text-center text-slate-600 bg-slate-50/70 border border-slate-200">
                          {recipVal.toFixed(4)}
                        </td>
                      );
                    })}
                    <td className="p-2 text-center font-bold bg-excel-output-bg text-slate-900 border border-emerald-200">
                      {ahpResult ? `${(ahpResult.weights_vector[i] * 100).toFixed(2)}%` : '—'}
                    </td>
                  </tr>
                ))}
                {ahpResult && (
                  <tr className="bg-slate-100 font-bold text-slate-800">
                    <td className="p-2 font-sans">Tổng cột S_j</td>
                    {ahpResult.column_sums.map((s, idx) => (
                      <td key={idx} className="p-2 text-center border border-slate-200">
                        {s.toFixed(2)}
                      </td>
                    ))}
                    <td className="p-2 text-center bg-emerald-200/70 border border-emerald-300">100.00%</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {experts.length > 1 && ahpResult && (
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-vnu-navy">
              <strong>Đang bật chế độ Hội đồng {experts.length} chuyên gia:</strong> Ma trận đồng thuận tính tự động bằng Trung bình nhân{' '}
              <KatexMath formula="a_{ij} = \left(\prod_{k=1}^{K} a_{ij}^{(k)}\right)^{1/K}" />.
            </div>
          )}

          {/* Inconsistent Pair Hints */}
          {ahpResult && !ahpResult.is_consistent && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 space-y-2">
              <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>CẢNH BÁO MÂU THUẪN LOGIC (CR = {ahpResult.cr_pct}% ≥ 10%) — Top 3 cặp cần rà soát:</span>
              </div>
              <ul className="space-y-1 text-xs text-rose-900">
                {ahpResult.inconsistent_pairs_hint.map((h) => (
                  <li key={h.pair} className="flex items-start gap-2">
                    <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-rose-200 text-rose-900 shrink-0">
                      {h.pair}
                    </span>
                    <span>{h.suggestion_text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* BLOCK B: CR GAUGE + LOCK WEIGHTS */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-sm font-bold text-vnu-navy">Khối B: Kiểm định Nhất quán (CR &lt; 10%)</h2>
            <EChartBox option={gaugeOption} height={190} />

            {ahpResult && (
              <div className="grid grid-cols-2 gap-2 text-xs font-mono mt-1">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-sans">Số tiêu chí (n)</div>
                  <div className="font-bold text-vnu-navy text-sm">{ahpResult.n_criteria}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-sans">Trị riêng λmax</div>
                  <div className="font-bold text-vnu-navy text-sm">{ahpResult.lambda_max.toFixed(6)}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-sans">Chỉ số CI</div>
                  <div className="font-bold text-vnu-navy text-sm">{ahpResult.ci.toFixed(6)}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-sans">Saaty RI(n)</div>
                  <div className="font-bold text-vnu-navy text-sm">{ahpResult.ri.toFixed(2)}</div>
                </div>
              </div>
            )}

            <div className="mt-3">
              <EChartBox option={weightsChartOption} height={180} />
            </div>
          </div>

          {/* Bind & Lock to Enterprise Cycle */}
          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <label className="block text-xs font-bold text-vnu-navy">
              Lưu & Khóa trọng số vào Kỳ đánh giá (D1):
            </label>
            <select
              value={selectedCycleId}
              onChange={(e) => setSelectedCycleId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="">-- Chế độ Sandbox (Chưa gắn kỳ) --</option>
              {cycles.map((cy) => (
                <option key={cy.id} value={cy.id}>
                  {cy.is_sandbox ? '[Sandbox] ' : ''}
                  {cy.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedCycleId || !ahpResult?.can_lock || busy || !user}
              onClick={handleSaveAndLockToCycle}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition ${
                ahpResult?.can_lock && selectedCycleId && user
                  ? 'bg-vnu-navy text-white hover:bg-vnu-navy-light cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Lock className="w-4 h-4" />
              {!ahpResult?.can_lock
                ? 'Đã chặn Khóa (CR >= 10% — BR-04)'
                : lockedSessionId
                  ? 'Đã Khóa Trọng số thành công'
                  : 'Lưu & Khóa Trọng số AHP sang Bước 6'}
            </button>
          </div>
        </div>
      </div>

      {/* BLOCK C: SHEET 2 SUBCRITERIA_WEIGHTS & B3 SWITCH */}
      {criteria.length === 6 && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
                Khối C • Ánh xạ Sheet 2 (SubCriteria_Weights)
              </span>
              <h2 className="text-lg font-bold text-vnu-navy">
                Công tắc Nguồn Trọng số (Ô B3) & Bảng 14 Tiêu chí Phụ (100 Điểm)
              </h2>
            </div>

            {/* Segmented B3 Switch */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              {(
                [
                  [1, 'B3 = 1: Đề xuất (30/20/20/10/10/10)'],
                  [2, 'B3 = 2: Trọng số AHP (Sheet 1)'],
                  [3, 'B3 = 3: Tùy chỉnh Local Weight']
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setWeightMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    weightMode === m
                      ? 'bg-vnu-navy text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {'error' in subWeightsResult ? (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              {subWeightsResult.error}
            </div>
          ) : (
            <>
              {/* 6-Group Summary */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse font-mono">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="p-2 text-left font-sans">Nhóm tiêu chí (6 nhóm)</th>
                      <th className="p-2 text-right">Đề xuất (B6:B11)</th>
                      <th className="p-2 text-right text-excel-link-text">AHP Sheet 1 (C6:C11)</th>
                      <th className="p-2 text-right bg-excel-output-bg">Đang kích hoạt (D6:D11)</th>
                      <th className="p-2 text-right">Tổng Local (SUMIF)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {subWeightsResult.group_summary.map((g) => (
                      <tr key={g.group_code}>
                        <td className="p-2 font-sans font-semibold text-vnu-navy">{g.group_name}</td>
                        <td className="p-2 text-right">{(g.proposed_weight * 100).toFixed(2)}%</td>
                        <td className="p-2 text-right font-semibold text-excel-link-text">
                          {(g.ahp_weight * 100).toFixed(2)}%
                        </td>
                        <td className="p-2 text-right font-bold bg-excel-output-bg">
                          {(g.active_weight * 100).toFixed(2)}%
                        </td>
                        <td className="p-2 text-right text-emerald-700 font-semibold">
                          {(g.local_sum_check * 100).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 14 Sub-criteria Detailed Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-vnu-navy text-white">
                      <th className="p-2.5 text-left">Mã</th>
                      <th className="p-2.5 text-left">Nhóm</th>
                      <th className="p-2.5 text-left">Tiêu chí phụ (14 tiêu chí)</th>
                      <th className="p-2.5 text-right">Local Weight</th>
                      <th className="p-2.5 text-right">Global Weight</th>
                      <th className="p-2.5 text-right bg-emerald-800">Điểm Toàn cục (/100)</th>
                      <th className="p-2.5 text-right">Đề xuất (/100)</th>
                      <th className="p-2.5 text-right">Chênh lệch</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    {subWeightsResult.sub_criteria.map((row) => (
                      <tr key={row.code} className="hover:bg-slate-50">
                        <td className="p-2 font-bold text-vnu-navy">{row.template_code}</td>
                        <td className="p-2 font-sans text-slate-600">{row.group_code}</td>
                        <td className="p-2 font-sans text-slate-800">{row.name_vi}</td>
                        <td className="p-2 text-right">
                          {weightMode === 3 ? (
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max="1"
                              value={Number((customLocals[row.code] ?? row.local_weight).toFixed(4))}
                              onChange={(e) =>
                                setCustomLocals((prev) => ({ ...prev, [row.code]: Number(e.target.value) }))
                              }
                              className="w-20 text-right px-1.5 py-0.5 rounded bg-excel-input-bg text-excel-input-text font-bold border border-amber-300"
                            />
                          ) : (
                            `${(row.local_weight * 100).toFixed(2)}%`
                          )}
                        </td>
                        <td className="p-2 text-right">{(row.global_weight * 100).toFixed(2)}%</td>
                        <td className="p-2 text-right font-bold bg-excel-output-bg text-slate-900">
                          {row.global_points.toFixed(2)}
                        </td>
                        <td className="p-2 text-right text-slate-500">{row.proposed_points.toFixed(2)}</td>
                        <td
                          className={`p-2 text-right font-semibold ${
                            row.difference > 0.005
                              ? 'text-emerald-700'
                              : row.difference < -0.005
                                ? 'text-rose-600'
                                : 'text-slate-400'
                          }`}
                        >
                          {row.difference >= 0 ? `+${row.difference.toFixed(2)}` : row.difference.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100 font-bold text-vnu-navy">
                      <td colSpan={4} className="p-2.5 font-sans">
                        TỔNG CỘNG 14 TIÊU CHÍ
                      </td>
                      <td className="p-2.5 text-right">{(subWeightsResult.total_global_weight * 100).toFixed(2)}%</td>
                      <td className="p-2.5 text-right bg-emerald-200/70">{subWeightsResult.total_global_points.toFixed(2)}</td>
                      <td className="p-2.5 text-right">{subWeightsResult.total_proposed_points.toFixed(2)}</td>
                      <td className="p-2.5 text-right">{subWeightsResult.total_difference.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
