import type * as echarts from 'echarts';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Copy,
  Edit3,
  FlaskConical,
  GitBranch,
  Save,
  Search,
  Sparkles,
  X
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ACADEMIC_REFERENCES,
  EIGHT_STEP_PROCESS,
  GLOSSARY_ENTRIES,
  MODEL_COMPARISON_MATRIX,
  PROJECT_METADATA,
  SCOPUS_BIBLIOMETRICS,
  SCOPUS_QUERY_STRING
} from '../../shared/constants';
import { EChartBox } from '../components/ui/EChartBox';
import { KatexMath } from '../components/ui/KatexMath';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';

interface ArticleRow {
  slug: string;
  title_vi: string;
  section_type: string;
  body_markdown: string;
  updated_at: string;
}

export function AcademicHubPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [scenarioFilter, setScenarioFilter] = useState<'all' | 'small' | 'many' | 'periodic'>('all');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [glossaryCat, setGlossaryCat] = useState<string>('ALL');
  const [showAllRefs, setShowAllRefs] = useState(false);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [editingArticle, setEditingArticle] = useState<ArticleRow | null>(null);
  const [savingCms, setSavingCms] = useState(false);
  const [cmsNotice, setCmsNotice] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ articles: ArticleRow[] }>('/api/v1/academic/hub', { skipAuth: true })
      .then((res) => setArticles(res.articles || []))
      .catch(() => {});
  }, []);

  const copyScopusQuery = () => {
    navigator.clipboard?.writeText(SCOPUS_QUERY_STRING);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scopusChartOption = useMemo<echarts.EChartsOption>(
    () => ({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const p = Array.isArray(params) ? params[0] : params;
          const idx = (p as { dataIndex: number }).dataIndex;
          const m = SCOPUS_BIBLIOMETRICS.models[idx];
          return `<strong>${m.model}</strong><br/>Số bài báo: <b>${m.count}</b> / 1.098<br/>Tần suất xuất hiện: <b>${m.pct}%</b>`;
        }
      },
      grid: { left: 48, right: 24, top: 32, bottom: 32 },
      xAxis: {
        type: 'category',
        data: SCOPUS_BIBLIOMETRICS.models.map((m) => m.model),
        axisLabel: { fontWeight: 'bold', color: '#0C234B' }
      },
      yAxis: {
        type: 'value',
        name: 'Số bài báo',
        max: 180,
        splitLine: { lineStyle: { type: 'dashed', color: '#e2e8f0' } }
      },
      series: [
        {
          type: 'bar',
          barWidth: '46%',
          data: SCOPUS_BIBLIOMETRICS.models.map((m) => ({
            value: m.count,
            itemStyle: { color: m.color, borderRadius: [8, 8, 0, 0] }
          })),
          label: {
            show: true,
            position: 'top',
            fontWeight: 'bold',
            color: '#0f172a',
            formatter: (params: unknown) => {
              const idx = (params as { dataIndex: number }).dataIndex;
              const m = SCOPUS_BIBLIOMETRICS.models[idx];
              return `${m.count} (${m.pct}%)`;
            }
          }
        }
      ]
    }),
    []
  );

  const filteredComparison = useMemo(
    () =>
      scenarioFilter === 'all'
        ? MODEL_COMPARISON_MATRIX
        : MODEL_COMPARISON_MATRIX.filter((row) => row.tags.includes(scenarioFilter)),
    [scenarioFilter]
  );

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((item) => {
      const catOk = glossaryCat === 'ALL' || item.category === glossaryCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.symbol.toLowerCase().includes(q) ||
        item.full_en.toLowerCase().includes(q) ||
        item.desc_vi.toLowerCase().includes(q)
      );
    });
  }, [glossarySearch, glossaryCat]);

  const handleSaveCms = async () => {
    if (!editingArticle) return;
    setSavingCms(true);
    try {
      await apiFetch(`/api/v1/academic/articles/${editingArticle.slug}`, {
        method: 'PUT',
        body: JSON.stringify({
          title_vi: editingArticle.title_vi,
          body_markdown: editingArticle.body_markdown
        })
      });
      setArticles((prev) =>
        prev.map((a) => (a.slug === editingArticle.slug ? { ...editingArticle, updated_at: new Date().toISOString() } : a))
      );
      setCmsNotice(`Đã lưu bài học liệu "${editingArticle.title_vi}" vào Cloudflare D1.`);
      setEditingArticle(null);
    } catch (err) {
      setCmsNotice(err instanceof Error ? err.message : 'Lỗi lưu nội dung CMS');
    } finally {
      setSavingCms(false);
    }
  };

  const row1Steps = EIGHT_STEP_PROCESS.filter((s) => s.row === 1);
  const row2StepsReversed = [...EIGHT_STEP_PROCESS.filter((s) => s.row === 2)].reverse();

  return (
    <div className="space-y-8">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-vnu-navy via-vnu-navy-light to-slate-900 text-white p-6 sm:p-8 shadow-lg border border-vnu-gold/40">
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-vnu-gold/50 text-xs font-semibold text-vnu-gold-light">
              <BookOpen className="w-3.5 h-3.5" />
              <span>UI-01 • Cổng Học liệu Tương tác & Hệ thống Hỗ trợ Ra quyết định (DSS)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
              {PROJECT_METADATA.title_vi}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-3xl">
              Số hóa công trình nghiên cứu học phần <strong>{PROJECT_METADATA.course}</strong> tại{' '}
              <strong>{PROJECT_METADATA.university_vi}</strong> — tích hợp tổng quan thư mục{' '}
              <strong>Scopus (1.098 bài báo)</strong>, bộ ba mô hình toán học{' '}
              <strong>AHP • TOPSIS • DEA (CCR/BCC)</strong> và <strong>Quy trình đánh giá 8 bước</strong> chuẩn doanh nghiệp.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                to="/ahp?demo=1"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vnu-gold text-vnu-navy font-bold text-xs sm:text-sm hover:bg-amber-400 transition shadow"
              >
                <Sparkles className="w-4 h-4" /> Demo 1: AHP 6×6 (CR = 0.22%)
              </Link>
              <Link
                to="/simulation?tab=scorecard&demo=2"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-vnu-navy font-bold text-xs sm:text-sm hover:bg-slate-100 transition shadow"
              >
                <Award className="w-4 h-4 text-emerald-600" /> Demo 2: Roastery X (75.8/100)
              </Link>
              <Link
                to="/simulation?tab=topsis&demo=3"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-semibold text-xs sm:text-sm transition"
              >
                <FlaskConical className="w-4 h-4 text-vnu-gold" /> Demo 3: TOPSIS & DEA 12 DMU
              </Link>
              <Link
                to="/workflow"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border border-emerald-400/40 font-semibold text-xs sm:text-sm transition"
              >
                <GitBranch className="w-4 h-4" /> Quy trình 8 Bước <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white/10 backdrop-blur rounded-xl p-4 border border-white/15 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/assets/vnu-is-logo.jpg"
                alt="VNU-IS Shield"
                className="w-12 h-12 rounded-lg bg-white p-1 object-contain"
              />
              <div>
                <div className="text-xs font-bold text-vnu-gold uppercase tracking-wider">
                  {PROJECT_METADATA.group_name}
                </div>
                <div className="text-xs text-slate-200">GVHD: {PROJECT_METADATA.lecturer}</div>
              </div>
            </div>
            <ul className="text-xs text-slate-200 space-y-1 border-t border-white/15 pt-2.5">
              {PROJECT_METADATA.members.map((m) => (
                <li key={m.student_id} className="flex justify-between">
                  <span>{m.name}</span>
                  <span className="font-mono text-vnu-gold-light">{m.student_id}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* LECTURER CMS ARTICLES SECTION (Editable by ACT-01) */}
      {articles.length > 0 && (
        <section className="space-y-3">
          {cmsNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex justify-between items-center">
              <span>{cmsNotice}</span>
              <button type="button" onClick={() => setCmsNotice(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            {articles.map((art) => (
              <div key={art.slug} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-bold text-vnu-navy">{art.title_vi}</h2>
                  {user?.role === 'LECTURER_ADMIN' && (
                    <button
                      type="button"
                      onClick={() => setEditingArticle(art)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 font-semibold shrink-0 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Sửa CMS
                    </button>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 whitespace-pre-line leading-relaxed">
                  {art.body_markdown.replace(/\*\*/g, '')}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CMS EDITOR MODAL (ACT-01 ONLY) */}
      {editingArticle && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-vnu-navy">Biên tập Học liệu CMS (ACT-01 Giảng viên)</h3>
              <button type="button" onClick={() => setEditingArticle(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề</label>
                <input
                  type="text"
                  value={editingArticle.title_vi}
                  onChange={(e) => setEditingArticle({ ...editingArticle, title_vi: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nội dung học liệu</label>
                <textarea
                  rows={6}
                  value={editingArticle.body_markdown}
                  onChange={(e) => setEditingArticle({ ...editingArticle, body_markdown: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={savingCms}
                onClick={handleSaveCms}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-vnu-navy text-white text-xs font-semibold hover:bg-vnu-navy-light cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> {savingCms ? 'Đang lưu...' : 'Lưu vào D1'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: SCOPUS LITERATURE REVIEW & BIBLIOMETRICS */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
                1. Tổng quan Thư mục Scopus (1990–2020)
              </span>
              <h2 className="text-lg font-bold text-vnu-navy">
                Tần suất 3 Mô hình trong 1.098 Bài báo Scopus
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-vnu-navy text-xs font-bold">
              Tronnebati et al. (2022)
            </span>
          </div>

          <EChartBox option={scopusChartOption} height={260} />

          {/* Copyable Scopus Query */}
          <div className="rounded-xl bg-slate-900 text-slate-100 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-vnu-gold uppercase tracking-wider">
                Câu truy vấn Scopus chuẩn (Scopus Search Query)
              </span>
              <button
                type="button"
                onClick={copyScopusQuery}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Đã sao chép' : 'Sao chép'}
              </button>
            </div>
            <pre className="font-mono text-xs text-sky-200 whitespace-pre-wrap leading-relaxed">
              {SCOPUS_QUERY_STRING}
            </pre>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
              Bằng chứng Học thuật Scopus
            </span>
            <h2 className="text-lg font-bold text-vnu-navy">4 Công trình Tổng quan Nền tảng</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
              <div className="text-2xl font-extrabold text-vnu-navy font-mono">1.098</div>
              <div className="text-xs text-slate-600 mt-0.5">Bài báo Green Supplier Selection (1990–2020)</div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
              <div className="text-2xl font-extrabold text-amber-800 font-mono">339</div>
              <div className="text-xs text-slate-600 mt-0.5">Ấn phẩm môi trường Mờ (Fuzzy MADM)</div>
            </div>
            <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
              <div className="text-2xl font-extrabold text-teal-800 font-mono">161</div>
              <div className="text-xs text-slate-600 mt-0.5">Nghiên cứu DEA lựa chọn NCC (2000–2020)</div>
            </div>
          </div>
          <div className="space-y-2.5">
            {SCOPUS_BIBLIOMETRICS.reviews.map((rev) => (
              <div key={rev.source} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="text-xs font-bold text-vnu-navy">{rev.source}</div>
                <div className="text-xs text-slate-700 mt-0.5">{rev.findings}</div>
                <div className="text-[11px] text-slate-500 mt-1">{rev.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: 8-STEP SNAKE PROCESS PREVIEW (FIGURE 8 PDF) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
              2. Quy trình Nghiệp vụ Đề xuất (Hình 8 — Bảng 12 PDF)
            </span>
            <h2 className="text-lg font-bold text-vnu-navy">
              Quy trình Đánh giá & Lựa chọn Nhà cung cấp 8 Bước (Tích hợp AHP – Scorecard – TOPSIS – DEA)
            </h2>
          </div>
          <Link
            to="/workflow"
            className="text-xs font-bold text-vnu-navy hover:underline inline-flex items-center gap-1"
          >
            Mở Không gian Vận hành Quy trình <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Row 1: Steps 1 -> 4 (Left to Right) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {row1Steps.map((st) => (
            <div
              key={st.step}
              className={`rounded-xl p-3.5 border transition ${
                st.is_model_step
                  ? 'bg-blue-50 border-blue-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-vnu-navy">
                  Bước {st.step} →
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                  {st.owner}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1.5">{st.title_vi}</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{st.summary}</p>
            </div>
          ))}
        </div>

        {/* Row 2: Steps 8 <- 7 <- 6 <- 5 (Snake Right to Left per Figure 8) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {row2StepsReversed.map((st) => (
            <div
              key={st.step}
              className={`rounded-xl p-3.5 border transition ${
                st.is_model_step
                  ? 'bg-blue-50 border-blue-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-vnu-navy">
                  {st.step === 8 ? '↺ ' : '← '}Bước {st.step}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                  {st.owner}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1.5">{st.title_vi}</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{st.summary}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">
          * <strong>Bước 4</strong> và <strong>Bước 6</strong> được tô xanh dương giống <em>Hình 8</em> báo cáo Nhóm 16: đánh dấu các bước sử dụng trực tiếp mô hình toán học (AHP, Scorecard 100 điểm, TOPSIS, DEA).
        </p>
      </section>

      {/* SECTION 3: 9-DIMENSION AHP – TOPSIS – DEA COMPARISON MATRIX */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
              3. Đối chiếu Mô hình (Bảng 10 PDF / Bảng 3.4 SRS)
            </span>
            <h2 className="text-lg font-bold text-vnu-navy">Ma trận So sánh Chuyên sâu AHP – TOPSIS – DEA</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'Tất cả 9 chiều'],
                ['small', 'DN nhỏ / Quán Cà phê'],
                ['many', 'Nhiều NCC (≥ 5)'],
                ['periodic', 'Kiểm toán định kỳ (DEA)']
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setScenarioFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  scenarioFilter === key
                    ? 'bg-vnu-navy text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-vnu-navy text-white">
                <th className="p-3 rounded-tl-xl font-semibold w-44">Chiều so sánh</th>
                <th className="p-3 font-semibold">AHP (Saaty, 1980)</th>
                <th className="p-3 font-semibold">TOPSIS (Hwang & Yoon, 1981)</th>
                <th className="p-3 rounded-tr-xl font-semibold">DEA (Charnes et al., 1978)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredComparison.map((row) => (
                <tr key={row.dimension} className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold text-vnu-navy align-top">{row.dimension}</td>
                  <td className="p-3 text-slate-700 align-top leading-relaxed">{row.ahp}</td>
                  <td className="p-3 text-slate-700 align-top leading-relaxed">{row.topsis}</td>
                  <td className="p-3 text-slate-700 align-top leading-relaxed">{row.dea}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 4: SEARCHABLE KATEX NOMENCLATURE & GLOSSARY */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
              4. Từ điển Thuật ngữ & Công thức Toán học LaTeX (Mục 1.4 SRS)
            </span>
            <h2 className="text-lg font-bold text-vnu-navy">Nomenclature & Glossary ({filteredGlossary.length} mục)</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={glossarySearch}
                onChange={(e) => setGlossarySearch(e.target.value)}
                placeholder="Tìm CR, TOPSIS, OTIF, CAPA..."
                className="pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-56 focus:outline-none focus:ring-2 focus:ring-vnu-navy/30"
              />
            </div>
            {['ALL', 'Model', 'AHP', 'TOPSIS', 'DEA', 'Operations'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGlossaryCat(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  glossaryCat === cat ? 'bg-vnu-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'Tất cả' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredGlossary.map((g) => (
            <div key={g.symbol} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-sm text-vnu-navy">{g.symbol}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                    {g.threshold}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{g.full_en}</div>
                <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{g.desc_vi}</p>
              </div>
              {g.latex && (
                <div className="pt-2 border-t border-slate-200/80 text-vnu-navy bg-white rounded-lg px-2.5 py-1.5 text-center">
                  <KatexMath formula={g.latex} />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: COMPLETE 20 ACADEMIC REFERENCES ([1]-[20] FROM GROUP 16 MIDTERM PDF) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
              5. Tài liệu Tham khảo Học thuật (Trang 42–43 Báo cáo Nhóm 16)
            </span>
            <h2 className="text-lg font-bold text-vnu-navy">Danh mục 20 Công trình Tham chiếu [1]–[20]</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAllRefs((v) => !v)}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-vnu-navy cursor-pointer"
          >
            {showAllRefs ? 'Thu gọn (8 mục đầu)' : 'Xem đủ cả 20 tài liệu'}
          </button>
        </div>
        <ol className="divide-y divide-slate-100 text-xs sm:text-sm">
          {(showAllRefs ? ACADEMIC_REFERENCES : ACADEMIC_REFERENCES.slice(0, 8)).map((ref) => (
            <li key={ref.id} className="py-2.5 flex items-start gap-3">
              <span className="font-mono font-bold text-vnu-navy shrink-0 w-7">[{ref.id}]</span>
              <div className="flex-1">
                <span className="text-slate-800">{ref.citation}</span>
                <span className="ml-2 inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-vnu-navy">
                  {ref.focus}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
