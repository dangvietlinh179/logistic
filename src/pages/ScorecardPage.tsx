import type * as echarts from 'echarts';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Lock,
  Printer,
  Save,
  Send,
  ShieldCheck
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { COFFEE_ROASTERY_SUB_CRITERIA, DEMO_2_ROASTERY_X_SCORES } from '../../shared/constants';
import { calculateScorecard, calculateSubCriteriaWeights } from '../../shared/math/scorecard';
import type { SubCriteriaWeightRow } from '../../shared/types';
import { EChartBox } from '../components/ui/EChartBox';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';

interface CycleEvalBrief {
  id: string;
  supplier_name: string;
  supplier_code: string;
  screening_status: string;
  scorecard_id: string | null;
  total_score: number | null;
  grade: string | null;
  scorecard_status: string | null;
}

interface ApprovalRow {
  level: number;
  approver_name: string;
  approver_role: string;
  decision: string;
  signature_hash: string;
  comment: string | null;
  signed_at: string;
}

export function ScorecardPage() {
  const { user, switchDemoRole } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [cycles, setCycles] = useState<Array<{ id: string; name: string }>>([]);
  const [cycleId, setCycleId] = useState(searchParams.get('cycleId') || '');
  const [evals, setEvals] = useState<CycleEvalBrief[]>([]);
  const [selectedEvalId, setSelectedEvalId] = useState(searchParams.get('evalId') || '');

  const [weightRows, setWeightRows] = useState<SubCriteriaWeightRow[]>(
    () => calculateSubCriteriaWeights({ mode: 1, sub_criteria: COFFEE_ROASTERY_SUB_CRITERIA }).sub_criteria
  );
  const [scores, setScores] = useState<Record<string, number>>({ ...DEMO_2_ROASTERY_X_SCORES });
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [comment, setComment] = useState('');
  const [scorecardId, setScorecardId] = useState<string | null>(null);
  const [scorecardStatus, setScorecardStatus] = useState<string>('DRAFT');
  const [approvals, setApprovals] = useState<ApprovalRow[]>([]);
  const [approvalComment, setApprovalComment] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [lastAutosaved, setLastAutosaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ cycles: Array<{ id: string; name: string }> }>('/api/v1/cycles')
      .then((res) => {
        setCycles(res.cycles || []);
        if (!cycleId && res.cycles.length > 0) setCycleId(res.cycles[0].id);
      })
      .catch(() => {});
  }, [user, cycleId]);

  useEffect(() => {
    if (!cycleId || !user) return;
    apiFetch<{
      evaluations: CycleEvalBrief[];
      sub_criteria_weights: Array<{
        sub_criterion_code: string;
        group_code: string;
        local_weight: number;
        global_weight: number;
        global_points: number;
        diff_from_proposed: number;
      }>;
      template_sub_criteria: Array<{
        code: string;
        template_code: string;
        group_code: string;
        group_name_en: string;
        name_vi: string;
        name_en: string;
        default_points: number;
      }>;
    }>(`/api/v1/cycles/${cycleId}`)
      .then((res) => {
        setEvals(res.evaluations || []);
        if (!selectedEvalId && res.evaluations.length > 0) {
          const passed = res.evaluations.find((e) => e.screening_status === 'PASSED') ?? res.evaluations[0];
          setSelectedEvalId(passed.id);
        }
        if (res.template_sub_criteria?.length > 0) {
          const wMap = new Map(res.sub_criteria_weights.map((w) => [w.sub_criterion_code, w]));
          setWeightRows(
            res.template_sub_criteria.map((sc) => {
              const w = wMap.get(sc.code);
              return {
                code: sc.code,
                template_code: sc.template_code,
                group_code: sc.group_code,
                group_name: `${sc.group_code} ${sc.group_name_en}`,
                name_vi: sc.name_vi,
                name_en: sc.name_en,
                local_weight: w?.local_weight ?? 0.5,
                global_weight: w?.global_weight ?? sc.default_points / 100,
                global_points: w?.global_points ?? sc.default_points,
                proposed_points: sc.default_points,
                difference: w?.diff_from_proposed ?? 0,
                group_local_sum: 1
              };
            })
          );
        }
      })
      .catch(() => {});
  }, [cycleId, user, selectedEvalId]);

  const loadScorecard = useCallback(async (evalId: string) => {
    if (!evalId) return;
    try {
      const res = await apiFetch<{
        scorecard: { id: string; status: string; comment: string | null } | null;
        items: Array<{ sub_criterion_code: string; raw_score: number; note: string | null }>;
        approvals: ApprovalRow[];
      }>(`/api/v1/evaluations/${evalId}/scorecard`);
      if (res.scorecard) {
        setScorecardId(res.scorecard.id);
        setScorecardStatus(res.scorecard.status);
        setComment(res.scorecard.comment || '');
        const nextScores: Record<string, number> = {};
        const nextNotes: Record<string, string> = {};
        for (const it of res.items) {
          nextScores[it.sub_criterion_code] = it.raw_score;
          if (it.note) nextNotes[it.sub_criterion_code] = it.note;
        }
        if (Object.keys(nextScores).length > 0) setScores(nextScores);
        setNotes(nextNotes);
      } else {
        setScorecardId(null);
        setScorecardStatus('DRAFT');
        setComment('');
        setScores(Object.fromEntries(weightRows.map((r) => [r.code, 4])));
        setNotes({});
      }
      setApprovals(res.approvals || []);
    } catch {
      // ignore
    }
  }, [weightRows]);

  useEffect(() => {
    if (selectedEvalId && user) loadScorecard(selectedEvalId);
  }, [selectedEvalId, user, loadScorecard]);

  const currentEval = evals.find((e) => e.id === selectedEvalId);
  const isLockedByScreening = currentEval ? currentEval.screening_status !== 'PASSED' : false;

  const liveResult = useMemo(() => {
    try {
      return calculateScorecard(
        weightRows,
        weightRows.map((w) => ({
          sub_criterion_code: w.code,
          raw_score: scores[w.code] ?? 4,
          note: notes[w.code]
        }))
      );
    } catch {
      return null;
    }
  }, [weightRows, scores, notes]);

  // Auto-save Draft every 30 seconds (NFR-13)
  useEffect(() => {
    if (!selectedEvalId || !user || isLockedByScreening || scorecardStatus !== 'DRAFT') return;
    const timer = setInterval(() => {
      if (['COMMITTEE_MEMBER', 'HEAD_PURCHASING', 'LECTURER_ADMIN'].includes(user.role)) {
        apiFetch(`/api/v1/evaluations/${selectedEvalId}/scorecard`, {
          method: 'POST',
          body: JSON.stringify({
            status: 'DRAFT',
            comment,
            items: weightRows.map((w) => ({
              sub_criterion_code: w.code,
              raw_score: scores[w.code] ?? 4,
              note: notes[w.code]
            }))
          })
        })
          .then(() => setLastAutosaved(new Date().toLocaleTimeString('vi-VN')))
          .catch(() => {});
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [selectedEvalId, user, isLockedByScreening, scorecardStatus, comment, weightRows, scores, notes]);

  const handleSaveScorecard = async (status: 'DRAFT' | 'SUBMITTED') => {
    if (!selectedEvalId) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ scorecard_id: string; total_score: number; grade: string }>(
        `/api/v1/evaluations/${selectedEvalId}/scorecard`,
        {
          method: 'POST',
          body: JSON.stringify({
            status,
            comment,
            items: weightRows.map((w) => ({
              sub_criterion_code: w.code,
              raw_score: scores[w.code] ?? 4,
              note: notes[w.code]
            }))
          })
        }
      );
      setScorecardId(res.scorecard_id);
      setScorecardStatus(status);
      setNotice({
        type: 'ok',
        text:
          status === 'SUBMITTED'
            ? `Đã nộp phiếu chấm điểm (${res.total_score.toFixed(2)}/100 — Hạng ${res.grade}) sang quy trình ký duyệt 3 cấp!`
            : `Đã lưu nháp phiếu điểm (${res.total_score.toFixed(2)}/100).`
      });
      loadScorecard(selectedEvalId);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lưu phiếu điểm thất bại.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSignLevel = async (level: 1 | 2 | 3) => {
    if (!scorecardId) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await apiFetch<{
        signature_hash: string;
        scorecard_status: string;
        avl_action: string | null;
        capa_created_id: string | null;
      }>(`/api/v1/scorecards/${scorecardId}/approvals`, {
        method: 'POST',
        body: JSON.stringify({ level, decision: 'APPROVED', comment: approvalComment || undefined })
      });
      setApprovalComment('');
      loadScorecard(selectedEvalId);
      setNotice({
        type: 'ok',
        text: `Đã ký duyệt Cấp ${level} (Hash: ${res.signature_hash.slice(0, 14)}…). ${
          res.avl_action ? `Kết quả AVL: ${res.avl_action}` : ''
        } ${res.capa_created_id ? '• Đã tự động sinh kế hoạch CAPA cho Hạng C!' : ''}`
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Ký duyệt thất bại.' });
    } finally {
      setBusy(false);
    }
  };

  const radarOption = useMemo<echarts.EChartsOption>(() => {
    const gs = liveResult?.group_subtotals ?? [];
    return {
      tooltip: {},
      legend: { bottom: 0 },
      radar: {
        indicator: gs.map((g) => ({ name: `${g.group_code} (${g.max_points.toFixed(0)}đ)`, max: g.max_points })),
        radius: '64%'
      },
      series: [
        {
          type: 'radar',
          data: [
            { value: gs.map((g) => g.max_points), name: 'Tối đa', lineStyle: { type: 'dashed', color: '#94a3b8' } },
            {
              value: gs.map((g) => Number(g.achieved.toFixed(2))),
              name: 'Điểm đạt',
              areaStyle: { color: 'rgba(12,35,75,0.22)' },
              lineStyle: { color: '#0C234B', width: 2.5 },
              itemStyle: { color: '#C9A227' }
            }
          ]
        }
      ]
    };
  }, [liveResult]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <Award className="w-12 h-12 text-vnu-navy mx-auto" />
        <h1 className="text-xl font-extrabold text-vnu-navy">Thẻ điểm 100 Điểm &amp; Phê duyệt 3 Cấp (UI-05)</h1>
        <p className="text-sm text-slate-600">Đăng nhập nhanh để chấm điểm Bước 6 và kiểm thử ký duyệt tuần tự 3 cấp (SoD):</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => switchDemoRole('COMMITTEE_MEMBER')} className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer">
            Hội đồng (Chấm &amp; Ký Cấp 1)
          </button>
          <button type="button" onClick={() => switchDemoRole('HEAD_PURCHASING')} className="px-4 py-2 rounded-xl bg-vnu-navy text-white text-xs font-bold cursor-pointer">
            Trưởng phòng Mua hàng (Ký Cấp 2)
          </button>
          <button type="button" onClick={() => switchDemoRole('DIRECTOR')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">
            Giám đốc (Ký Cấp 3 → AVL)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
            UI-05 • Bước 6 &amp; Bước 7: Thẻ điểm 100 Điểm, Gap Analysis &amp; Ký duyệt Tuần tự 3 Cấp
          </span>
          <h1 className="text-xl font-extrabold text-vnu-navy">
            Phiếu Chấm điểm Nhà cung cấp &amp; Phê duyệt AVL
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={cycleId}
            onChange={(e) => {
              setCycleId(e.target.value);
              setSelectedEvalId('');
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
          >
            {cycles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={selectedEvalId}
            onChange={(e) => {
              setSelectedEvalId(e.target.value);
              setSearchParams({ cycleId, evalId: e.target.value });
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
          >
            {evals.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.supplier_name} ({ev.screening_status})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-vnu-navy text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> In Báo cáo A4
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

      {isLockedByScreening && (
        <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-900 flex items-center gap-3">
          <Lock className="w-6 h-6 text-rose-600 shrink-0" />
          <div className="text-xs sm:text-sm">
            <strong>BR-03 (ERR_SCREENING_FAILED_LOCKED):</strong> Nhà cung cấp <strong>{currentEval?.supplier_name}</strong> có trạng thái sàng lọc Bước 3 là <code>{currentEval?.screening_status}</code> nên bị khóa cứng chức năng chấm điểm Bước 6 trên cả giao diện và API!
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* LEFT: 14-CRITERIA SCORECARD TABLE */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-vnu-navy">
                Phiếu chấm 14 tiêu chí — {currentEval?.supplier_name ?? 'Nhà cung cấp'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Trạng thái phiếu: <strong className="font-mono text-vnu-navy">{scorecardStatus}</strong>
                {lastAutosaved && <span className="ml-2 text-emerald-700">• Tự động lưu nháp lúc {lastAutosaved}</span>}
              </p>
            </div>
            <div className="no-print flex gap-2">
              <button
                type="button"
                disabled={busy || isLockedByScreening}
                onClick={() => handleSaveScorecard('DRAFT')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Lưu nháp
              </button>
              <button
                type="button"
                disabled={busy || isLockedByScreening}
                onClick={() => handleSaveScorecard('SUBMITTED')}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-vnu-navy text-white text-xs font-bold hover:bg-vnu-navy-light disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Nộp Phiếu điểm
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-vnu-navy text-white">
                  <th className="p-2 text-left">Mã</th>
                  <th className="p-2 text-left">Tiêu chí</th>
                  <th className="p-2 text-right">Tối đa</th>
                  <th className="p-2 text-center">Điểm (1–5)</th>
                  <th className="p-2 text-right bg-emerald-800">Quy đổi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(liveResult?.items ?? []).map((it) => (
                  <tr key={it.sub_criterion_code} className={it.is_weak ? 'bg-amber-50/70' : ''}>
                    <td className="p-2 font-mono font-bold text-vnu-navy">{it.template_code}</td>
                    <td className="p-2 text-slate-800">
                      {it.name_vi}
                      {it.is_weak && (
                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold">
                          ≤ 3
                        </span>
                      )}
                    </td>
                    <td className="p-2 text-right font-mono text-slate-500">{it.global_points.toFixed(2)}</td>
                    <td className="p-1.5 text-center">
                      <div className="inline-flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            disabled={isLockedByScreening}
                            onClick={() => setScores((p) => ({ ...p, [it.sub_criterion_code]: n }))}
                            className={`w-6 h-6 rounded text-xs font-bold font-mono cursor-pointer disabled:opacity-40 ${
                              it.raw_score === n
                                ? n <= 3
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-vnu-navy text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="p-2 text-right font-mono font-bold bg-excel-output-bg">
                      {it.weighted_score.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nhận xét tổng hợp của Hội đồng</label>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ghi chú điểm mạnh, điểm yếu và kiến nghị đàm phán..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* RIGHT: GRADE + RADAR + SEQUENTIAL 3-LEVEL APPROVALS (BR-11, BR-12, TC-12, TC-13) */}
        <div className="lg:col-span-5 space-y-5">
          {liveResult && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500">Tổng điểm hiện tại</div>
                  <div className="text-4xl font-black font-mono text-vnu-navy">
                    {liveResult.total_score.toFixed(2)}
                    <span className="text-base font-normal text-slate-400"> / 100</span>
                  </div>
                </div>
                <div
                  className={`px-4 py-2 rounded-2xl border-2 text-center ${
                    liveResult.grade === 'A'
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : liveResult.grade === 'B'
                        ? 'bg-blue-50 border-blue-400 text-vnu-navy'
                        : liveResult.grade === 'C'
                          ? 'bg-amber-50 border-amber-400 text-amber-800'
                          : 'bg-rose-50 border-rose-400 text-rose-800'
                  }`}
                >
                  <div className="text-[10px] font-bold">XẾP HẠNG</div>
                  <div className="text-3xl font-black">{liveResult.grade}</div>
                </div>
              </div>
              <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                {liveResult.recommended_action}
              </p>
              <EChartBox option={radarOption} height={235} />
            </div>
          )}

          {/* SEQUENTIAL 3-LEVEL SIGNATURE WORKFLOW */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-vnu-navy flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Bước 7: Phê duyệt Tuần tự 3 Cấp &amp; SoD (BR-11/12)
            </h3>

            <input
              type="text"
              value={approvalComment}
              onChange={(e) => setApprovalComment(e.target.value)}
              placeholder="Ý kiến chỉ đạo khi ký duyệt (tùy chọn)..."
              className="no-print w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />

            <div className="space-y-2.5">
              {(
                [
                  [1, 'Cấp 1 — Thành viên Hội đồng (ACT-05)', 'COMMITTEE_MEMBER'],
                  [2, 'Cấp 2 — Trưởng phòng Mua hàng (ACT-03)', 'HEAD_PURCHASING'],
                  [3, 'Cấp 3 — Ban Giám đốc → Cập nhật AVL (ACT-06)', 'DIRECTOR']
                ] as const
              ).map(([lvl, label, requiredRole]) => {
                const signed = approvals.find((a) => a.level === lvl && a.decision === 'APPROVED');
                return (
                  <div
                    key={lvl}
                    className={`p-3 rounded-xl border text-xs ${
                      signed ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-vnu-navy">{label}</span>
                      {signed ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                          ĐÃ KÝ
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy || !scorecardId || scorecardStatus === 'DRAFT'}
                          onClick={() => handleSignLevel(lvl)}
                          className="no-print px-2.5 py-1 rounded-lg bg-vnu-navy hover:bg-vnu-navy-light disabled:bg-slate-300 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Ký Cấp {lvl}
                        </button>
                      )}
                    </div>
                    {signed ? (
                      <div className="mt-1.5 text-[11px] text-emerald-900 space-y-0.5">
                        <div>
                          Người ký: <strong>{signed.approver_name}</strong> • {new Date(signed.signed_at).toLocaleString('vi-VN')}
                        </div>
                        <div className="font-mono text-[10px] text-slate-600 truncate">
                          Chữ ký SHA-256: {signed.signature_hash}
                        </div>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500 mt-1">
                        Vai trò yêu cầu: <code>{requiredRole}</code> (đổi nhanh trên Quick Demo Role Switcher ở góc trên).
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
