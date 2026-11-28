import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  ShieldCheck,
  Upload,
  Users,
  XCircle
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EIGHT_STEP_PROCESS, MANDATORY_SCREENING_CONDITIONS } from '../../shared/constants';
import type { KraljicClass } from '../../shared/types';
import { apiFetch, downloadExcelFile } from '../lib/api';
import { useAuth } from '../lib/auth';

interface CycleRow {
  id: string;
  name: string;
  item_category: string;
  kraljic_class: KraljicClass;
  evaluation_depth: string;
  template_id: string;
  template_name_vi: string;
  status: string;
  is_sandbox: number;
}

interface CycleDetail {
  cycle: CycleRow;
  committee: Array<{ user_id: string; full_name: string; department: string; is_chair: number; role: string }>;
  is_valid_quorum: boolean;
  evaluations: Array<{
    id: string;
    supplier_id: string;
    supplier_code: string;
    supplier_name: string;
    screening_status: 'PENDING' | 'PASSED' | 'FAILED_EXCLUDED';
    cond1_valid_license?: number;
    cond2_no_violations_3y?: number;
    cond3_industry_standards?: number;
    cond4_nda_coc?: number;
    fail_reason?: string | null;
    scorecard_id?: string | null;
    total_score?: number | null;
    grade?: string | null;
    scorecard_status?: string | null;
    evidence_count: number;
    onsite_audit_count: number;
  }>;
  ahp_session?: { cr_value: number; is_locked: number } | null;
}

interface UserOption {
  id: string;
  full_name: string;
  department: string;
  role: string;
}

interface SupplierOption {
  id: string;
  supplier_code: string;
  name: string;
}

interface TemplateOption {
  id: string;
  code: string;
  name_vi: string;
  industry: string;
}

export function WorkflowPage() {
  const { user, switchDemoRole } = useAuth();
  const [cycles, setCycles] = useState<CycleRow[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>('');
  const [detail, setDetail] = useState<CycleDetail | null>(null);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
  const [templates, setTemplates] = useState<TemplateOption[]>([]);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Create Cycle form
  const [showNewCycle, setShowNewCycle] = useState(false);
  const [newCycleName, setNewCycleName] = useState('');
  const [newItemCat, setNewItemCat] = useState('Hạt cà phê rang (Roasted coffee beans)');
  const [newKraljic, setNewKraljic] = useState<KraljicClass>('STRATEGIC');
  const [newTplId, setNewTplId] = useState('tpl-coffee');

  // Step 2 Committee Selection
  const [committeeIds, setCommitteeIds] = useState<string[]>([]);

  // Step 3 Screening Drawer state
  const [screeningEvalId, setScreeningEvalId] = useState<string | null>(null);
  const [conds, setConds] = useState({
    cond1_valid_license: true,
    cond2_no_violations_3y: true,
    cond3_industry_standards: true,
    cond4_nda_coc: true,
    fail_reason: ''
  });

  // Step 5 Evidence Upload state
  const [evidenceEvalId, setEvidenceEvalId] = useState<string | null>(null);
  const [evidences, setEvidences] = useState<
    Array<{ id: string; evidence_type: string; title: string; file_name: string; uploader_name: string; uploaded_at: string }>
  >([]);
  const [evType, setEvType] = useState('ON_SITE_AUDIT');
  const [evTitle, setEvTitle] = useState('');
  const [evFile, setEvFile] = useState<File | null>(null);

  // Add Supplier to cycle
  const [addSupId, setAddSupId] = useState('');

  const loadCycleDetail = useCallback(async (cycleId: string) => {
    if (!cycleId) return;
    try {
      const res = await apiFetch<CycleDetail>(`/api/v1/cycles/${cycleId}`);
      setDetail(res);
      setCommitteeIds(res.committee.map((m) => m.user_id));
    } catch (e) {
      setNotice({ type: 'err', text: e instanceof Error ? e.message : 'Không tải được kỳ đánh giá.' });
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      apiFetch<{ cycles: CycleRow[] }>('/api/v1/cycles'),
      apiFetch<{ templates: TemplateOption[] }>('/api/v1/templates', { skipAuth: true }),
      apiFetch<{ suppliers: SupplierOption[] }>('/api/v1/suppliers').catch(() => ({ suppliers: [] })),
      apiFetch<{ users: UserOption[] }>('/api/v1/auth/users').catch(() => ({ users: [] }))
    ]).then(([cRes, tRes, sRes, uRes]) => {
      setCycles(cRes.cycles || []);
      setTemplates(tRes.templates || []);
      setSuppliers(sRes.suppliers || []);
      setUsers(uRes.users || []);
      if (cRes.cycles.length > 0 && !selectedCycleId) {
        setSelectedCycleId(cRes.cycles[0].id);
      }
    });
  }, [user, selectedCycleId]);

  useEffect(() => {
    if (selectedCycleId && user) loadCycleDetail(selectedCycleId);
  }, [selectedCycleId, user, loadCycleDetail]);

  const handleCreateCycle = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const res = await apiFetch<{ cycle: CycleRow; evaluation_depth: string }>('/api/v1/cycles', {
        method: 'POST',
        body: JSON.stringify({
          name: newCycleName,
          item_category: newItemCat,
          kraljic_class: newKraljic,
          template_id: newTplId
        })
      });
      setCycles((prev) => [res.cycle, ...prev]);
      setSelectedCycleId(res.cycle.id);
      setShowNewCycle(false);
      setNewCycleName('');
      setNotice({
        type: 'ok',
        text: `Đã khởi tạo kỳ đánh giá "${res.cycle.name}" — phân loại ${newKraljic} → độ sâu ${res.evaluation_depth} (BR-01).`
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi tạo kỳ đánh giá.' });
    }
  };

  const handleSaveCommittee = async () => {
    if (!selectedCycleId) return;
    setNotice(null);
    try {
      const members = committeeIds.map((uid, idx) => {
        const u = users.find((x) => x.id === uid);
        return { user_id: uid, department: u?.department || 'Purchasing', is_chair: idx === 0 };
      });
      const res = await apiFetch<{ member_count: number; department_count: number }>(
        `/api/v1/cycles/${selectedCycleId}/committee`,
        {
          method: 'PUT',
          body: JSON.stringify({ members })
        }
      );
      setNotice({
        type: 'ok',
        text: `Đã chốt Hội đồng gồm ${res.member_count} thành viên từ ${res.department_count} phòng ban (is_valid_quorum = true, BR-02).`
      });
      loadCycleDetail(selectedCycleId);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Chốt hội đồng thất bại.' });
    }
  };

  const handleAddSupplierToCycle = async () => {
    if (!selectedCycleId || !addSupId) return;
    setNotice(null);
    try {
      await apiFetch(`/api/v1/cycles/${selectedCycleId}/evaluations`, {
        method: 'POST',
        body: JSON.stringify({ supplier_id: addSupId })
      });
      setAddSupId('');
      loadCycleDetail(selectedCycleId);
      setNotice({ type: 'ok', text: 'Đã bổ sung Nhà cung cấp vào kỳ đánh giá.' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Không thể thêm NCC.' });
    }
  };

  const handleSaveScreening = async (e: FormEvent) => {
    e.preventDefault();
    if (!screeningEvalId) return;
    setNotice(null);
    try {
      const res = await apiFetch<{ overall_pass: boolean; screening_status: string }>(
        `/api/v1/evaluations/${screeningEvalId}/screening`,
        { method: 'PUT', body: JSON.stringify(conds) }
      );
      setScreeningEvalId(null);
      loadCycleDetail(selectedCycleId);
      setNotice({
        type: res.overall_pass ? 'ok' : 'err',
        text: res.overall_pass
          ? 'Đạt 4/4 điều kiện Bước 3 (PASSED) — Đã mở khóa Bước 6 chấm điểm!'
          : 'Không đạt Sàng lọc Bước 3 (FAILED_EXCLUDED) — Hệ thống đã khóa cứng Bước 6 (BR-03 / TC-02)!'
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi lưu kết quả sàng lọc.' });
    }
  };

  const openEvidences = async (evalId: string) => {
    setEvidenceEvalId(evalId);
    const res = await apiFetch<{ evidences: typeof evidences }>(`/api/v1/evaluations/${evalId}/evidences`);
    setEvidences(res.evidences || []);
  };

  const handleUploadEvidence = async (e: FormEvent) => {
    e.preventDefault();
    if (!evidenceEvalId || !evFile) return;
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', evFile);
      fd.append('evidence_type', evType);
      fd.append('title', evTitle || evFile.name);
      await apiFetch(`/api/v1/evaluations/${evidenceEvalId}/evidences`, { method: 'POST', body: fd });
      setEvFile(null);
      setEvTitle('');
      openEvidences(evidenceEvalId);
      loadCycleDetail(selectedCycleId);
      setNotice({ type: 'ok', text: 'Đã tải tệp minh chứng lên Cloudflare R2 thành công!' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Tải lên R2 thất bại.' });
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <ShieldCheck className="w-12 h-12 text-vnu-navy mx-auto" />
        <h1 className="text-xl font-extrabold text-vnu-navy">Quy trình Đánh giá Nhà cung cấp 8 Bước (UI-03)</h1>
        <p className="text-sm text-slate-600">Chọn nhanh 1 vai trò nghiệp vụ để thực hành đầy đủ Bước 1 → Bước 8:</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => switchDemoRole('HEAD_PURCHASING')}
            className="px-4 py-2 rounded-xl bg-vnu-navy text-white text-xs font-bold cursor-pointer"
          >
            Trưởng phòng Mua hàng (Bước 1–4)
          </button>
          <button
            type="button"
            onClick={() => switchDemoRole('PURCHASING_LEGAL')}
            className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
          >
            Mua hàng / Pháp chế (Bước 3 &amp; 5)
          </button>
        </div>
      </div>
    );
  }

  const row1 = EIGHT_STEP_PROCESS.filter((s) => s.row === 1);
  const row2Rev = [...EIGHT_STEP_PROCESS.filter((s) => s.row === 2)].reverse();

  return (
    <div className="space-y-6">
      {/* HEADER + CYCLE SELECTOR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-vnu-gold-dark">
            UI-03 • Trụ cột 1: Không gian Quy trình Đánh giá 8 Bước (Hình 8 PDF)
          </span>
          <h1 className="text-xl font-extrabold text-vnu-navy">Quản lý Kỳ Đánh giá, Hội đồng, Sàng lọc &amp; Minh chứng R2</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCycleId}
            onChange={(e) => setSelectedCycleId(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white min-w-60"
          >
            {cycles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.is_sandbox ? '[Sandbox] ' : ''}
                {c.name} ({c.kraljic_class})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowNewCycle((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-vnu-navy text-white text-xs font-bold hover:bg-vnu-navy-light cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tạo Kỳ mới (Bước 1)
          </button>
          {selectedCycleId && (
            <button
              type="button"
              onClick={() =>
                downloadExcelFile(`/api/v1/cycles/${selectedCycleId}/workbooks/export`, `Cycle_${selectedCycleId}.xlsx`)
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel Kỳ
            </button>
          )}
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

      {/* NEW CYCLE FORM (STEP 1 KRALJIC — TC-01) */}
      {showNewCycle && (
        <form onSubmit={handleCreateCycle} className="bg-blue-50/70 rounded-2xl border border-blue-200 p-5 space-y-4">
          <h2 className="text-sm font-bold text-vnu-navy">Bước 1: Khởi tạo Kỳ đánh giá &amp; Phân loại Kraljic (BR-01)</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tên kỳ đánh giá</label>
              <input
                required
                placeholder="VD: Đánh giá NCC Cà phê Q1/2027"
                value={newCycleName}
                onChange={(e) => setNewCycleName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nhóm mặt hàng</label>
              <input
                required
                value={newItemCat}
                onChange={(e) => setNewItemCat(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phân loại Kraljic (BR-01)</label>
              <select
                value={newKraljic}
                onChange={(e) => setNewKraljic(e.target.value as KraljicClass)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="STRATEGIC">Strategic → Đánh giá toàn diện + On-site Audit</option>
                <option value="LEVERAGE">Leverage → Đánh giá hồ sơ chuẩn</option>
                <option value="ROUTINE">Routine → Kiểm tra gọn nhẹ</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bộ tiêu chí (Template)</label>
              <select
                value={newTplId}
                onChange={(e) => setNewTplId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name_vi}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewCycle(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-vnu-navy text-white text-xs font-bold cursor-pointer"
            >
              Khởi tạo Kỳ đánh giá
            </button>
          </div>
        </form>
      )}

      {/* 2-ROW SNAKE STEPPER (FIGURE 8 PDF) */}
      {detail && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-vnu-navy">
              Tiến độ Kỳ: <span className="text-blue-700">{detail.cycle.name}</span> • Kraljic:{' '}
              <span className="px-2 py-0.5 rounded bg-vnu-gold-light text-vnu-navy">{detail.cycle.kraljic_class}</span>{' '}
              ({detail.cycle.evaluation_depth})
            </div>
            <div className="flex gap-2">
              <Link to="/ahp" className="text-xs font-bold text-blue-700 hover:underline">
                Mở Bước 4 (AHP) →
              </Link>
              <Link to="/scorecard" className="text-xs font-bold text-emerald-700 hover:underline">
                Mở Bước 6–7 (Scorecard) →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {row1.map((st) => (
              <div
                key={st.step}
                className={`p-3 rounded-xl border text-xs ${
                  st.is_model_step ? 'bg-blue-50 border-blue-300' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="font-extrabold text-vnu-navy">Bước {st.step}: {st.title_vi} →</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{st.owner}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {row2Rev.map((st) => (
              <div
                key={st.step}
                className={`p-3 rounded-xl border text-xs ${
                  st.is_model_step ? 'bg-blue-50 border-blue-300' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="font-extrabold text-vnu-navy">
                  {st.step === 8 ? '↺ ' : '← '}Bước {st.step}: {st.title_vi}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{st.owner}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* STEP 2 COMMITTEE + STEP 3 SCREENING & STEP 5 R2 EVIDENCES */}
      {detail && (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* STEP 2: EVALUATION COMMITTEE (QUORUM >= 3, BR-02, TC-01) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-vnu-navy flex items-center gap-2">
                <Users className="w-4 h-4 text-vnu-gold-dark" /> Bước 2: Hội đồng Đánh giá
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  detail.is_valid_quorum ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                }`}
              >
                {detail.committee.length} / ≥ 3 thành viên
              </span>
            </div>

            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {users
                .filter((u) => !['SUPPLIER', 'STUDENT_SANDBOX'].includes(u.role))
                .map((u) => {
                  const checked = committeeIds.includes(u.id);
                  return (
                    <label
                      key={u.id}
                      className={`flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer ${
                        checked ? 'bg-blue-50 border-blue-300' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) setCommitteeIds((prev) => [...prev, u.id]);
                            else setCommitteeIds((prev) => prev.filter((id) => id !== u.id));
                          }}
                          className="accent-vnu-navy"
                        />
                        <span className="font-semibold text-slate-800">{u.full_name}</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                        {u.department}
                      </span>
                    </label>
                  );
                })}
            </div>

            <button
              type="button"
              onClick={handleSaveCommittee}
              className="w-full py-2 rounded-xl bg-vnu-navy hover:bg-vnu-navy-light text-white text-xs font-bold cursor-pointer"
            >
              Chốt Hội đồng ({committeeIds.length} thành viên — kiểm tra ≥ 3)
            </button>
          </div>

          {/* STEP 3 & STEP 5: SUPPLIER EVALUATIONS TABLE */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-vnu-navy">
                Bước 3 (Sàng lọc Pass/Fail) &amp; Bước 5 (Minh chứng Cloudflare R2)
              </h2>
              <div className="flex items-center gap-1.5">
                <select
                  value={addSupId}
                  onChange={(e) => setAddSupId(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="">+ Thêm NCC vào kỳ...</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.supplier_code} — {s.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!addSupId}
                  onClick={handleAddSupplierToCycle}
                  className="px-3 py-1.5 rounded-lg bg-vnu-navy disabled:bg-slate-300 text-white text-xs font-bold cursor-pointer"
                >
                  Thêm
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-vnu-navy text-white">
                    <th className="p-2.5 text-left">Nhà cung cấp</th>
                    <th className="p-2.5 text-center">Sàng lọc Bước 3</th>
                    <th className="p-2.5 text-center">Minh chứng R2</th>
                    <th className="p-2.5 text-center">Điểm Bước 6</th>
                    <th className="p-2.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {detail.evaluations.map((ev) => {
                    const isFailed = ev.screening_status === 'FAILED_EXCLUDED';
                    const isPassed = ev.screening_status === 'PASSED';
                    return (
                      <tr key={ev.id} className={isFailed ? 'bg-rose-50/50' : 'hover:bg-slate-50'}>
                        <td className="p-2.5">
                          <div className="font-bold text-vnu-navy">{ev.supplier_name}</div>
                          <div className="text-[11px] font-mono text-slate-500">{ev.supplier_code}</div>
                          {ev.fail_reason && (
                            <div className="text-[11px] text-rose-700 mt-0.5">Lý do loại: {ev.fail_reason}</div>
                          )}
                        </td>
                        <td className="p-2.5 text-center">
                          {isPassed ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> PASSED (4/4)
                            </span>
                          ) : isFailed ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                              <XCircle className="w-3.5 h-3.5" /> FAILED_EXCLUDED
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                              PENDING
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => openEvidences(ev.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-vnu-navy font-semibold cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" /> {ev.evidence_count} tệp
                            {detail.cycle.kraljic_class === 'STRATEGIC' && ev.onsite_audit_count === 0 && isPassed && (
                              <span className="text-[10px] text-amber-700 ml-1">(Cần Audit)</span>
                            )}
                          </button>
                        </td>
                        <td className="p-2.5 text-center font-mono">
                          {ev.total_score != null ? (
                            <span className="font-extrabold text-vnu-navy">
                              {ev.total_score.toFixed(1)} ({ev.grade})
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="p-2.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setScreeningEvalId(ev.id);
                              setConds({
                                cond1_valid_license: ev.cond1_valid_license !== 0,
                                cond2_no_violations_3y: ev.cond2_no_violations_3y !== 0,
                                cond3_industry_standards: ev.cond3_industry_standards !== 0,
                                cond4_nda_coc: ev.cond4_nda_coc !== 0,
                                fail_reason: ev.fail_reason || ''
                              });
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer"
                          >
                            Sàng lọc B3
                          </button>
                          {isPassed ? (
                            <Link
                              to={`/scorecard?evalId=${ev.id}&cycleId=${selectedCycleId}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-vnu-navy text-white font-semibold hover:bg-vnu-navy-light"
                            >
                              Chấm B6 <ArrowRight className="w-3 h-3" />
                            </Link>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 text-slate-500 font-semibold cursor-not-allowed"
                              title="BR-03: Bị khóa do chưa đạt 4/4 điều kiện Sàng lọc Bước 3"
                            >
                              <Lock className="w-3 h-3" /> Đã khóa B6
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3 PASS/FAIL GATEKEEPER MODAL (TC-02) */}
      {screeningEvalId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveScreening}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <h3 className="text-base font-extrabold text-vnu-navy">
              Bước 3: Sàng lọc 4 Điều kiện Bắt buộc Pass/Fail (Bảng 14 — BR-03)
            </h3>
            <div className="space-y-2.5">
              {MANDATORY_SCREENING_CONDITIONS.map((c) => (
                <div key={c.key} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-vnu-navy">
                      {c.code}: {c.title_vi}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{c.evidence_hint}</div>
                  </div>
                  <div className="inline-flex rounded-lg overflow-hidden border border-slate-300 shrink-0 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setConds((p) => ({ ...p, [c.key]: true }))}
                      className={`px-2.5 py-1 cursor-pointer ${
                        conds[c.key] ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => setConds((p) => ({ ...p, [c.key]: false }))}
                      className={`px-2.5 py-1 cursor-pointer ${
                        !conds[c.key] ? 'bg-rose-600 text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      Fail
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {!(
              conds.cond1_valid_license &&
              conds.cond2_no_violations_3y &&
              conds.cond3_industry_standards &&
              conds.cond4_nda_coc
            ) && (
              <div>
                <label className="block text-xs font-bold text-rose-700 mb-1">
                  Lý do loại bắt buộc (khi có ≥ 1 điều kiện Fail):
                </label>
                <textarea
                  required
                  minLength={5}
                  rows={2}
                  value={conds.fail_reason}
                  onChange={(e) => setConds((p) => ({ ...p, fail_reason: e.target.value }))}
                  placeholder="VD: Vi phạm nghiêm trọng quy định môi trường trong 3 năm gần nhất..."
                  className="w-full rounded-lg border border-rose-300 px-3 py-2 text-xs"
                />
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setScreeningEvalId(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-vnu-navy text-white text-xs font-bold cursor-pointer"
              >
                Lưu Kết quả Sàng lọc
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 5 CLOUDFLARE R2 EVIDENCE MODAL */}
      {evidenceEvalId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-vnu-navy">
                Bước 5: Kho Minh chứng Nhà cung cấp (Cloudflare R2 — ≤ 10 MB)
              </h3>
              <button type="button" onClick={() => setEvidenceEvalId(null)} className="text-xs font-bold text-slate-500 cursor-pointer">
                Đóng ✕
              </button>
            </div>

            <form onSubmit={handleUploadEvidence} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Loại minh chứng</label>
                  <select
                    value={evType}
                    onChange={(e) => setEvType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="ON_SITE_AUDIT">Biên bản Đánh giá tại chỗ (On-site Audit)</option>
                    <option value="DOCUMENT">Hồ sơ pháp lý / Chứng nhận ISO / ATTP</option>
                    <option value="SAMPLE_TEST">Biên bản Thử nếm / Mẫu thử QA</option>
                    <option value="FINANCIAL_STMT">Báo cáo Tài chính</option>
                    <option value="QA_RECORD">Nhật ký QA / Khiếu nại</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề minh chứng</label>
                  <input
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="VD: Biên bản Audit xưởng rang Q4"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.xlsx"
                  onChange={(e) => setEvFile(e.target.files?.[0] ?? null)}
                  className="text-xs"
                />
                <button
                  type="submit"
                  disabled={!evFile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-vnu-navy disabled:bg-slate-300 text-white text-xs font-bold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Tải lên Cloudflare R2
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {evidences.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">Chưa có tệp minh chứng nào.</p>
              ) : (
                evidences.map((ev) => (
                  <div key={ev.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-vnu-navy">{ev.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {ev.evidence_type} • {ev.file_name} • bởi {ev.uploader_name}
                      </div>
                    </div>
                    <a
                      href={`/api/v1/evidences/${ev.id}/download`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-blue-50 text-vnu-navy font-semibold hover:bg-blue-100"
                    >
                      Tải về
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
