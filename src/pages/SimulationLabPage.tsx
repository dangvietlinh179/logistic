import type * as echarts from 'echarts';
import {
  AlertTriangle,
  Award,
  Download,
  Eye,
  EyeOff,
  FlaskConical,
  Plus,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  COFFEE_ROASTERY_SUB_CRITERIA,
  DEA_DEFAULT_INPUTS,
  DEA_DEFAULT_OUTPUTS,
  DEMO_1_AHP_CRITERIA,
  DEMO_1_AHP_UPPER_TRIANGLE,
  DEMO_2_ROASTERY_X_SCORES,
  DEMO_3_DEA_12_DMUS,
  DEMO_3_DEA_8_DMUS,
  DEMO_3_TOPSIS_ALTERNATIVES,
  DEMO_3_TOPSIS_CRITERIA,
  DEMO_3_TOPSIS_DECOY_E
} from '../../shared/constants';
import { calculateAhp } from '../../shared/math/ahp';
import { runDea } from '../../shared/math/dea';
import { calculateScorecard, calculateSubCriteriaWeights } from '../../shared/math/scorecard';
import { rebalanceWeights, runTopsis } from '../../shared/math/topsis';
import type {
  DeaDmuInput,
  DeaModelType,
  DeaOrientation,
  TopsisAlternativeInput,
  TopsisCriterionInput,
  WeightSourceMode
} from '../../shared/types';
import { EChartBox } from '../components/ui/EChartBox';
import { downloadExcelFile } from '../lib/api';

type SimTab = 'topsis' | 'dea' | 'scorecard';

export function SimulationLabPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as SimTab) || 'topsis';
  const [activeTab, setActiveTab] = useState<SimTab>(
    ['topsis', 'dea', 'scorecard'].includes(initialTab) ? initialTab : 'topsis'
  );

  // TOPSIS State
  const [topsisCriteria, setTopsisCriteria] = useState<TopsisCriterionInput[]>(DEMO_3_TOPSIS_CRITERIA);
  const [topsisAlts, setTopsisAlts] = useState<TopsisAlternativeInput[]>(DEMO_3_TOPSIS_ALTERNATIVES);
  const [hideSupplierD, setHideSupplierD] = useState(false);
  const [includeDecoyE, setIncludeDecoyE] = useState(false);
  const [showIntermediateSteps, setShowIntermediateSteps] = useState(false);

  // DEA State
  const [deaModel, setDeaModel] = useState<DeaModelType>('CCR');
  const [deaOrient, setDeaOrient] = useState<DeaOrientation>('INPUT');
  const [deaDmus, setDeaDmus] = useState<DeaDmuInput[]>(DEMO_3_DEA_12_DMUS);
  const [computeSE, setComputeSE] = useState(true);

  // Roastery X Sandbox Scorecard State (Demo 2)
  const [roasteryMode, setRoasteryMode] = useState<WeightSourceMode>(1);
  const [roasteryScores, setRoasteryScores] = useState<Record<string, number>>({ ...DEMO_2_ROASTERY_X_SCORES });

  useEffect(() => {
    const demo = searchParams.get('demo');
    if (demo === '2') {
      setActiveTab('scorecard');
      setRoasteryMode(1);
      setRoasteryScores({ ...DEMO_2_ROASTERY_X_SCORES });
    } else if (demo === '3') {
      setActiveTab('topsis');
      resetTopsisBase();
    }
  }, [searchParams]);

  const resetTopsisBase = () => {
    setTopsisCriteria(DEMO_3_TOPSIS_CRITERIA);
    setTopsisAlts(DEMO_3_TOPSIS_ALTERNATIVES);
    setHideSupplierD(false);
    setIncludeDecoyE(false);
  };

  // Baseline TOPSIS (4 Suppliers A-D with current weights) for Rank Reversal detection
  const topsisBaseline = useMemo(() => {
    try {
      return runTopsis({ run_name: 'Baseline', criteria: topsisCriteria, alternatives: topsisAlts });
    } catch {
      return null;
    }
  }, [topsisCriteria, topsisAlts]);

  const activeTopsisAlts = useMemo(() => {
    let list = hideSupplierD ? topsisAlts.filter((a) => a.label !== 'Supplier D') : [...topsisAlts];
    if (includeDecoyE) list = [...list, DEMO_3_TOPSIS_DECOY_E];
    return list;
  }, [topsisAlts, hideSupplierD, includeDecoyE]);

  const topsisResult = useMemo(() => {
    try {
      const compare = hideSupplierD || includeDecoyE;
      return runTopsis({
        run_name: 'TOPSIS Simulation',
        criteria: topsisCriteria,
        alternatives: activeTopsisAlts,
        previous_ranking:
          compare && topsisBaseline
            ? topsisBaseline.results.map((r) => ({ label: r.label, rank: r.rank, ci: r.ci }))
            : undefined,
        previous_ideal_positive: compare ? topsisBaseline?.ideal_positive : undefined,
        previous_ideal_negative: compare ? topsisBaseline?.ideal_negative : undefined
      });
    } catch {
      return null;
    }
  }, [topsisCriteria, activeTopsisAlts, hideSupplierD, includeDecoyE, topsisBaseline]);

  // Real-time DEA Calculation
  const deaResult = useMemo(() => {
    try {
      return runDea({
        model_type: deaModel,
        orientation: deaOrient,
        inputs: DEA_DEFAULT_INPUTS,
        outputs: DEA_DEFAULT_OUTPUTS,
        dmus: deaDmus,
        compute_scale_efficiency: computeSE
      });
    } catch {
      return null;
    }
  }, [deaModel, deaOrient, deaDmus, computeSE]);

  // Real-time Roastery X Scorecard (Demo 2)
  const roasteryResult = useMemo(() => {
    const ahpDemo = calculateAhp({
      criteria: DEMO_1_AHP_CRITERIA,
      expert_matrices: [{ expert_id: 'demo', upper_triangle: DEMO_1_AHP_UPPER_TRIANGLE }]
    });
    const ahpMap = Object.fromEntries(ahpDemo.priority_weights.map((p) => [p.code, p.weight]));
    const w = calculateSubCriteriaWeights({
      mode: roasteryMode,
      sub_criteria: COFFEE_ROASTERY_SUB_CRITERIA,
      ahp_group_weights: ahpMap
    });
    return calculateScorecard(
      w.sub_criteria,
      w.sub_criteria.map((sc) => ({ sub_criterion_code: sc.code, raw_score: roasteryScores[sc.code] ?? 4 }))
    );
  }, [roasteryMode, roasteryScores]);

  // Charts
  const topsisChartOption = useMemo<echarts.EChartsOption>(() => {
    const rows = topsisResult?.results ?? [];
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 0, textStyle: { fontSize: 11 } },
      grid: { left: 40, right: 20, top: 24, bottom: 42 },
      xAxis: { type: 'category', data: rows.map((r) => `#${r.rank} ${r.label}`) },
      yAxis: { type: 'value', max: 1 },
      series: [
        {
          name: 'Closeness C_i',
          type: 'bar',
          data: rows.map((r) => Number(r.ci.toFixed(4))),
          itemStyle: { color: '#0C234B', borderRadius: [6, 6, 0, 0] },
          label: { show: true, position: 'top', fontWeight: 'bold', fontSize: 11 }
        },
        {
          name: 'D+ (tới A+)',
          type: 'bar',
          data: rows.map((r) => Number(r.d_plus.toFixed(4))),
          itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] }
        },
        {
          name: 'D- (tới A-)',
          type: 'bar',
          data: rows.map((r) => Number(r.d_minus.toFixed(4))),
          itemStyle: { color: '#10b981', borderRadius: [4, 4, 0, 0] }
        }
      ]
    };
  }, [topsisResult]);

  const deaScatterOption = useMemo<echarts.EChartsOption>(() => {
    const rows = deaResult?.results ?? [];
    const effPoints = rows
      .filter((r) => r.is_efficient)
      .map((r) => [deaDmus[r.index].inputs[0], deaDmus[r.index].outputs[0], r.theta, r.label]);
    const ineffPoints = rows
      .filter((r) => !r.is_efficient)
      .map((r) => [deaDmus[r.index].inputs[0], deaDmus[r.index].outputs[0], r.theta, r.label]);

    return {
      tooltip: {
        formatter: (p: unknown) => {
          const d = (p as { data: [number, number, number, string] }).data;
          return `<strong>${d[3]}</strong><br/>Purchase Price: ${d[0]}<br/>Acceptance Rate: ${d[1]}%<br/>Hiệu quả θ*: <b>${d[2].toFixed(4)}</b>`;
        }
      },
      legend: { bottom: 0 },
      grid: { left: 52, right: 24, top: 24, bottom: 44 },
      xAxis: { type: 'value', name: 'Purchase Price (Input 1)', scale: true },
      yAxis: { type: 'value', name: 'Acceptance % (Output 1)', scale: true },
      series: [
        {
          name: 'Đường biên hiệu quả (θ* = 1.0)',
          type: 'scatter',
          symbolSize: 15,
          itemStyle: { color: '#059669' },
          data: effPoints
        },
        {
          name: 'Chưa tối ưu (θ* < 1.0)',
          type: 'scatter',
          symbolSize: 12,
          itemStyle: { color: '#f59e0b' },
          data: ineffPoints
        }
      ]
    };
  }, [deaResult, deaDmus]);

  const roasteryRadarOption = useMemo<echarts.EChartsOption>(() => {
    const groups = roasteryResult.group_subtotals;
    return {
      tooltip: {},
      legend: { bottom: 0 },
      radar: {
        indicator: groups.map((g) => ({ name: `${g.group_code} (${g.max_points.toFixed(0)}đ)`, max: g.max_points })),
        radius: '66%'
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: groups.map((g) => Number(g.max_points.toFixed(2))),
              name: 'Điểm tối đa',
              lineStyle: { type: 'dashed', color: '#94a3b8' },
              itemStyle: { color: '#94a3b8' }
            },
            {
              value: groups.map((g) => Number(g.achieved.toFixed(2))),
              name: 'Roastery X đạt được',
              areaStyle: { color: 'rgba(12, 35, 75, 0.22)' },
              lineStyle: { color: '#0C234B', width: 2.5 },
              itemStyle: { color: '#C9A227' }
            }
          ]
        }
      ]
    };
  }, [roasteryResult]);

  const handleSliderChange = (idx: number, newWeight: number) => {
    const nextW = rebalanceWeights(
      topsisCriteria.map((c) => c.weight),
      idx,
      newWeight
    );
    setTopsisCriteria((prev) => prev.map((c, i) => ({ ...c, weight: nextW[i] })));
  };

  const applyTc10Price45 = () => {
    const w = [0.25, 0.2, 0.45, 0.1];
    setTopsisCriteria((prev) => prev.map((c, i) => ({ ...c, weight: w[i] })));
  };

  const handleExportDemoExcel = async () => {
    await downloadExcelFile('/api/v1/workbooks/export', 'VNU-IS_G16_Simulation_Lab.xlsx', {
      topsisCriteria,
      topsisAlternatives: activeTopsisAlts,
      scorecard: {
        supplierName: 'Roastery X',
        cycleName: 'Sandbox Case Study (Bảng 18–19)',
        templateName: 'Coffee Roastery',
        screeningPassed: true,
        result: roasteryResult
      },
      dea: deaResult ?? undefined
    });
  };

  return (
    <div className="space-y-6">
      {/* STICKY 1-CLICK DEMO BAR (UI-06) */}
      <div className="no-print bg-gradient-to-r from-vnu-navy to-vnu-navy-light text-white rounded-2xl p-4 sm:p-5 shadow-md border border-vnu-gold/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="w-5 h-5 text-vnu-gold" />
            <div>
              <h1 className="text-base sm:text-lg font-extrabold">
                UI-06 • Phòng Thí nghiệm Mô phỏng Tương tác (1-Click Demo & Simulation Lab)
              </h1>
              <p className="text-xs text-slate-300">
                Môi trường Sandbox cô lập hoàn toàn khỏi dữ liệu sản xuất (BR-13) — Phản hồi độ nhạy &lt; 100 ms (NFR-04).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportDemoExcel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel (5 Sheets)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> In PDF A4
            </button>
          </div>
        </div>

        {/* 1-Click Demo Buttons */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('topsis');
              resetTopsisBase();
              setSearchParams({ tab: 'topsis' });
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'topsis'
                ? 'bg-vnu-gold text-vnu-navy shadow'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Demo 3A: TOPSIS 4 NCC A–D (Sheet 3)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('dea');
              setDeaDmus(DEMO_3_DEA_12_DMUS);
              setSearchParams({ tab: 'dea' });
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'dea'
                ? 'bg-vnu-gold text-vnu-navy shadow'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" /> Demo 3B: DEA CCR/BCC (8 & 12 DMU)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('scorecard');
              setRoasteryMode(1);
              setRoasteryScores({ ...DEMO_2_ROASTERY_X_SCORES });
              setSearchParams({ tab: 'scorecard' });
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'scorecard'
                ? 'bg-vnu-gold text-vnu-navy shadow'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Demo 2: Case Study Roastery X (75.8/100)
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: TOPSIS SIMULATOR + SENSITIVITY + 2-TIER RANK REVERSAL */}
      {/* ============================================================ */}
      {activeTab === 'topsis' && (
        <div className="space-y-6">
          {/* 2-Tier Rank Reversal Banners */}
          {topsisResult?.rank_reversal.banner_level === 'RED_RANK_REVERSAL' && (
            <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-900 flex items-start gap-3 shadow-xs">
              <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-extrabold text-sm">
                  ĐẢO NGƯỢC THỨ HẠNG (RANK REVERSAL DETECTED!)
                </div>
                <p className="text-xs sm:text-sm leading-relaxed">{topsisResult.rank_reversal.message_vi}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {topsisResult.rank_reversal.ci_deltas.map((d) => (
                    <span key={d.label} className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-rose-200">
                      {d.label}: #{d.prev_rank} ({d.prev_ci.toFixed(4)}) → <strong>#{d.curr_rank} ({d.curr_ci.toFixed(4)})</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {topsisResult?.rank_reversal.banner_level === 'AMBER_IDEAL_SHIFT' && (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-400 text-amber-950 flex items-start gap-3 shadow-xs">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-extrabold text-sm">
                  CẢNH BÁO DỊCH CHUYỂN A+/A- &amp; NGUY CƠ RANK REVERSAL (TC-10)
                </div>
                <p className="text-xs sm:text-sm leading-relaxed">{topsisResult.rank_reversal.message_vi}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {topsisResult.rank_reversal.ci_deltas.map((d) => (
                    <span key={d.label} className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-amber-200">
                      {d.label}: {d.prev_ci.toFixed(4)} → <strong>{d.curr_ci.toFixed(4)}</strong> (Δ {d.delta >= 0 ? '+' : ''}
                      {d.delta.toFixed(4)})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Left: Weight Sensitivity Sliders + Decision Matrix */}
            <div className="lg:col-span-7 space-y-5">
              {/* Weight Sensitivity Sliders (< 100 ms) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-vnu-navy">
                      Thanh trượt Phân tích Độ nhạy Trọng số (Tổng luôn = 100%)
                    </h2>
                    <p className="text-xs text-slate-500">Kéo thanh trượt để quan sát thứ hạng đổi tức thì (&lt; 100 ms).</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={applyTc10Price45}
                      className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 font-bold text-xs hover:bg-amber-200 cursor-pointer"
                    >
                      Thử Giá = 45% (TC-10)
                    </button>
                    <button
                      type="button"
                      onClick={resetTopsisBase}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Khôi phục gốc
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {topsisCriteria.map((c, idx) => (
                    <div key={c.name} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-vnu-navy">
                          {c.name}{' '}
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                              c.type === 'Benefit' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {c.type}
                          </span>
                        </span>
                        <span className="font-mono font-extrabold text-vnu-navy">
                          {(c.weight * 100).toFixed(1)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.85}
                        step={0.01}
                        value={c.weight}
                        onChange={(e) => handleSliderChange(idx, Number(e.target.value))}
                        className="w-full accent-vnu-navy cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Decision Matrix X + Rank Reversal Experiment Toggles */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-vnu-navy">Ma trận Quyết định X (Có thể sửa trực tiếp)</h2>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setHideSupplierD((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        hideSupplierD
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {hideSupplierD ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {hideSupplierD ? 'Hiện lại Supplier D' : 'Ẩn Supplier D (TC-10)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncludeDecoyE((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        includeDecoyE
                          ? 'bg-rose-600 text-white border-rose-700'
                          : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {includeDecoyE ? 'Bỏ NCC mồi E' : 'Thêm NCC mồi E (Đảo hạng thật!)'}
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse font-mono">
                    <thead>
                      <tr className="bg-vnu-navy text-white">
                        <th className="p-2.5 text-left font-sans">Nhà cung cấp</th>
                        {topsisCriteria.map((c) => (
                          <th key={c.name} className="p-2.5 text-center">
                            {c.name}
                            <div className="text-[10px] font-normal text-vnu-gold-light">{c.type}</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {activeTopsisAlts.map((alt, rowIdx) => {
                        const isDecoy = alt.label === DEMO_3_TOPSIS_DECOY_E.label;
                        return (
                          <tr key={alt.label} className={isDecoy ? 'bg-rose-50/70' : ''}>
                            <td className="p-2 font-sans font-semibold text-vnu-navy">{alt.label}</td>
                            {alt.values.map((val, colIdx) => (
                              <td key={colIdx} className="p-1.5 text-center">
                                <input
                                  type="number"
                                  disabled={isDecoy}
                                  value={val}
                                  onChange={(e) => {
                                    const num = Math.max(0, Number(e.target.value));
                                    setTopsisAlts((prev) =>
                                      prev.map((item) =>
                                        item.label === alt.label
                                          ? {
                                              ...item,
                                              values: item.values.map((v, j) => (j === colIdx ? num : v))
                                            }
                                          : item
                                      )
                                    );
                                  }}
                                  className="w-20 text-center py-1 rounded bg-excel-input-bg text-excel-input-text font-bold border border-amber-300/70 disabled:opacity-60"
                                />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right: TOPSIS Ranking + ECharts */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-vnu-navy">Bảng Xếp hạng TOPSIS &amp; Biểu đồ D+/D-/Ci</h2>
                {topsisResult && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    #1 {topsisResult.best_supplier}
                  </span>
                )}
              </div>

              <EChartBox option={topsisChartOption} height={260} />

              {topsisResult && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse font-mono">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                        <th className="p-2 text-center">Hạng</th>
                        <th className="p-2 text-left font-sans">Nhà cung cấp</th>
                        <th className="p-2 text-right">D+</th>
                        <th className="p-2 text-right">D-</th>
                        <th className="p-2 text-right bg-excel-output-bg">C_i</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {topsisResult.results.map((r) => (
                        <tr key={r.label} className={r.rank === 1 ? 'bg-emerald-50/70 font-bold' : ''}>
                          <td className="p-2 text-center">#{r.rank}</td>
                          <td className="p-2 font-sans text-vnu-navy">{r.label}</td>
                          <td className="p-2 text-right">{r.d_plus.toFixed(4)}</td>
                          <td className="p-2 text-right">{r.d_minus.toFixed(4)}</td>
                          <td className="p-2 text-right font-bold bg-excel-output-bg">{r.ci.toFixed(4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowIntermediateSteps((v) => !v)}
                className="text-xs font-semibold text-vnu-navy hover:underline cursor-pointer"
              >
                {showIntermediateSteps ? 'Ẩn ma trận trung gian (Norm, A+, A-)' : 'Xem chi tiết A+, A- & chuẩn vector Norm_j'}
              </button>

              {showIntermediateSteps && topsisResult && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-1">
                  <div>
                    <strong>Norm_j:</strong> [{topsisResult.column_norms.map((v) => v.toFixed(4)).join(', ')}]
                  </div>
                  <div>
                    <strong>A+ (Lý tưởng dương):</strong> [{topsisResult.ideal_positive.map((v) => v.toFixed(4)).join(', ')}]
                  </div>
                  <div>
                    <strong>A- (Lý tưởng âm):</strong> [{topsisResult.ideal_negative.map((v) => v.toFixed(4)).join(', ')}]
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: DEA EFFICIENCY SIMULATOR (CCR / BCC — TC-11)          */}
      {/* ============================================================ */}
      {activeTab === 'dea' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {(['CCR', 'BCC'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDeaModel(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      deaModel === m ? 'bg-vnu-navy text-white' : 'text-slate-600'
                    }`}
                  >
                    {m === 'CCR' ? 'CCR (CRS)' : 'BCC (VRS)'}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {(['INPUT', 'OUTPUT'] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setDeaOrient(o)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      deaOrient === o ? 'bg-vnu-navy text-white' : 'text-slate-600'
                    }`}
                  >
                    {o === 'INPUT' ? 'Input-Oriented' : 'Output-Oriented'}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={computeSE}
                  onChange={(e) => setComputeSE(e.target.checked)}
                  className="accent-vnu-navy"
                />
                Tính Hiệu quả Quy mô (SE = θ_CCR / θ_BCC)
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDeaDmus(DEMO_3_DEA_8_DMUS)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  deaDmus.length === 8
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                }`}
              >
                Nạp 8 DMU (Cảnh báo &lt; 12 — TC-11)
              </button>
              <button
                type="button"
                onClick={() => setDeaDmus(DEMO_3_DEA_12_DMUS)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  deaDmus.length === 12
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                Nạp đủ 12 DMU (Đạt chuẩn Cooper et al.)
              </button>
            </div>
          </div>

          {/* Sample Size Warning Banner (BR-CALC-03 / TC-11) */}
          {deaResult?.sample_size_warning && (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-400 text-amber-950 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <div className="font-extrabold">CẢNH BÁO CỠ MẪU DEA KHÔNG ĐỦ CHUẨN (BR-CALC-03)</div>
                <p className="mt-0.5">{deaResult.warning_message}</p>
              </div>
            </div>
          )}

          {/* DEA Summary + Scatter Chart */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-vnu-navy">Biểu đồ Đường biên Hiệu quả (Input 1 vs Output 1)</h2>
              {deaResult && (
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-lg font-extrabold text-emerald-700 font-mono">{deaResult.efficient_count}</div>
                    <div className="text-[11px] text-slate-600">Hiệu quả mạnh</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="text-lg font-extrabold text-amber-700 font-mono">{deaResult.inefficient_count}</div>
                    <div className="text-[11px] text-slate-600">Cần cải thiện</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
                    <div className="text-lg font-extrabold text-vnu-navy font-mono">
                      {(deaResult.avg_efficiency * 100).toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-600">Trung bình θ*</div>
                  </div>
                </div>
              )}
              <EChartBox option={deaScatterOption} height={290} />
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-vnu-navy">
                  Kết quả Giải Quy hoạch Tuyến tính DEA ({deaModel} — {deaOrient})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDeaDmus((prev) => [
                      ...prev,
                      {
                        label: `DMU-${String(prev.length + 1).padStart(2, '0')} (Mới)`,
                        inputs: [55, 8.5],
                        outputs: [95.0, 92.0]
                      }
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-vnu-navy cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm DMU
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse font-mono">
                  <thead>
                    <tr className="bg-vnu-navy text-white">
                      <th className="p-2 text-left font-sans">DMU (NCC)</th>
                      <th className="p-2 text-right">Giá / Log.</th>
                      <th className="p-2 text-right">QA% / OTIF%</th>
                      <th className="p-2 text-right bg-emerald-800">θ*</th>
                      {computeSE && <th className="p-2 text-right">SE</th>}
                      <th className="p-2 text-left font-sans">Tập chuẩn Peers (λ*) &amp; Slacks</th>
                      <th className="p-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {deaResult?.results.map((r) => (
                      <tr key={r.index} className={r.is_efficient ? 'bg-emerald-50/50' : ''}>
                        <td className="p-2 font-sans font-semibold text-vnu-navy">
                          {r.label}
                          {r.outlier_flags.length > 0 && (
                            <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                              &gt;3σ
                            </span>
                          )}
                        </td>
                        <td className="p-2 text-right text-slate-600">
                          {deaDmus[r.index].inputs[0]} / {deaDmus[r.index].inputs[1]}
                        </td>
                        <td className="p-2 text-right text-slate-600">
                          {deaDmus[r.index].outputs[0]} / {deaDmus[r.index].outputs[1]}
                        </td>
                        <td className="p-2 text-right font-extrabold bg-excel-output-bg">
                          {r.theta.toFixed(4)}
                        </td>
                        {computeSE && (
                          <td className="p-2 text-right">{(r.scale_efficiency ?? 1).toFixed(4)}</td>
                        )}
                        <td className="p-2 font-sans text-[11px] text-slate-700">
                          <div>
                            {r.peers.map((p) => `${p.label.split(' ')[0]} (${p.lambda.toFixed(2)})`).join(', ')}
                          </div>
                          {!r.is_efficient && (
                            <div className="text-[10px] text-amber-800 font-mono">
                              Mục tiêu cắt giảm: -{r.input_reduction_potential_pct}% • s-=[{r.slacks.inputs.map((v) => v.toFixed(2)).join(',')}]
                            </div>
                          )}
                        </td>
                        <td className="p-1 text-center">
                          {deaDmus.length > 2 && (
                            <button
                              type="button"
                              onClick={() => setDeaDmus((prev) => prev.filter((_, i) => i !== r.index))}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: DEMO 2 — CASE STUDY ROASTERY X (75.80/100 GRADE B)    */}
      {/* ============================================================ */}
      {activeTab === 'scorecard' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-vnu-navy">
                  Demo 2: Thẻ điểm 100 Điểm — Case Study <em>Roastery X</em> (Bảng 18–19 PDF)
                </h2>
                <p className="text-xs text-slate-500">
                  Điều chỉnh thang điểm thô 1–5 hoặc gạt nguồn trọng số B3 để xem điểm và Hạng cập nhật tức thì.
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setRoasteryMode(1)}
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                    roasteryMode === 1 ? 'bg-vnu-navy text-white' : 'text-slate-600'
                  }`}
                >
                  B3 = 1 (Đề xuất)
                </button>
                <button
                  type="button"
                  onClick={() => setRoasteryMode(2)}
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                    roasteryMode === 2 ? 'bg-vnu-navy text-white' : 'text-slate-600'
                  }`}
                >
                  B3 = 2 (AHP)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-vnu-navy text-white">
                    <th className="p-2 text-left">Mã</th>
                    <th className="p-2 text-left">Tiêu chí ngành Quán Cà phê / Rang xay</th>
                    <th className="p-2 text-right">Tối đa</th>
                    <th className="p-2 text-center">Điểm (1–5)</th>
                    <th className="p-2 text-right bg-emerald-800">Quy đổi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {roasteryResult.items.map((it) => (
                    <tr key={it.sub_criterion_code} className={it.is_weak ? 'bg-amber-50/70' : ''}>
                      <td className="p-2 font-mono font-bold text-vnu-navy">{it.template_code}</td>
                      <td className="p-2 text-slate-800">
                        {it.name_vi}
                        {it.is_weak && (
                          <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                            Điểm yếu (≤ 3)
                          </span>
                        )}
                      </td>
                      <td className="p-2 text-right font-mono text-slate-600">{it.global_points.toFixed(2)}</td>
                      <td className="p-1.5 text-center">
                        <div className="inline-flex gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() =>
                                setRoasteryScores((prev) => ({ ...prev, [it.sub_criterion_code]: n }))
                              }
                              className={`w-6 h-6 rounded text-xs font-bold font-mono cursor-pointer transition ${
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
          </div>

          {/* Right: Total Score + Grade + Radar + Gap Analysis */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500">Tổng điểm Thẻ điểm 100 điểm</div>
                  <div className="text-4xl font-extrabold text-vnu-navy font-mono mt-0.5">
                    {roasteryResult.total_score.toFixed(2)}
                    <span className="text-lg text-slate-400 font-normal"> / 100</span>
                  </div>
                </div>
                <div
                  className={`px-4 py-2 rounded-2xl text-center border-2 ${
                    roasteryResult.grade === 'A'
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : roasteryResult.grade === 'B'
                        ? 'bg-blue-50 border-blue-400 text-vnu-navy'
                        : roasteryResult.grade === 'C'
                          ? 'bg-amber-50 border-amber-400 text-amber-800'
                          : 'bg-rose-50 border-rose-400 text-rose-800'
                  }`}
                >
                  <div className="text-xs font-bold">XẾP HẠNG</div>
                  <div className="text-3xl font-black">{roasteryResult.grade}</div>
                </div>
              </div>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <strong>Hành động đề xuất:</strong> {roasteryResult.recommended_action}
              </p>
              <EChartBox option={roasteryRadarOption} height={260} />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-vnu-navy">
                Phân tích Khoảng hụt (Gap Analysis — Sắp xếp giảm dần)
              </h3>
              <div className="space-y-2">
                {roasteryResult.gap_ranking.map((g) => (
                  <div key={g.group_code} className="text-xs">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-800">{g.group}</span>
                      <span className="font-mono">
                        <strong>{g.achieved.toFixed(1)}</strong>/{g.max_points.toFixed(1)} (Hụt{' '}
                        <span className="text-rose-600 font-bold">-{g.gap.toFixed(1)}</span>)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
                      <div
                        className="h-full bg-vnu-navy rounded-full"
                        style={{ width: `${Math.min(100, g.pct_achieved)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-200 text-xs text-amber-900">
                <strong>Tiêu chí yếu (≤ 3 điểm):</strong> {roasteryResult.weak_items.length} tiêu chí (
                {roasteryResult.weak_items.map((w) => w.template_code).join(', ') || 'Không có'}).
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
