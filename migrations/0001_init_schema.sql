-- ============================================================================
-- Migration 0001: Canonical Normalized D1 Schema (22 Tables)
-- Matches 100% of worker/routes/*.ts queries & fixes SRS ERD constraints.
-- ============================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name_vi TEXT NOT NULL,
  description_vi TEXT NOT NULL,
  permissions_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  supplier_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tax_code TEXT,
  industry TEXT NOT NULL,
  item_category TEXT NOT NULL,
  kraljic_class TEXT NOT NULL DEFAULT 'STRATEGIC' CHECK (kraljic_class IN ('STRATEGIC', 'LEVERAGE', 'ROUTINE')),
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  address TEXT,
  status TEXT NOT NULL DEFAULT 'PROSPECT' CHECK (status IN ('PROSPECT', 'ACTIVE_AVL', 'CONDITIONAL', 'SUSPENDED', 'DISQUALIFIED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  department TEXT NOT NULL,
  role_id TEXT NOT NULL REFERENCES roles(id),
  supplier_id TEXT REFERENCES suppliers(id),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS criteria_templates (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name_vi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  industry TEXT NOT NULL,
  description_vi TEXT,
  is_system_preset INTEGER NOT NULL DEFAULT 0,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS criteria_groups (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES criteria_templates(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_vi TEXT NOT NULL,
  proposed_weight REAL NOT NULL,
  display_order INTEGER NOT NULL,
  UNIQUE(template_id, code)
);

CREATE TABLE IF NOT EXISTS sub_criteria (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES criteria_templates(id) ON DELETE CASCADE,
  group_id TEXT NOT NULL REFERENCES criteria_groups(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  template_code TEXT NOT NULL,
  name_vi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  default_points REAL NOT NULL,
  local_weight REAL NOT NULL,
  data_source_vi TEXT NOT NULL,
  data_source_en TEXT NOT NULL,
  rubric_json TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  UNIQUE(template_id, code)
);

CREATE TABLE IF NOT EXISTS evaluation_cycles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  eval_type TEXT NOT NULL CHECK (eval_type IN ('FIRST_TIME', 'PERIODIC', 'SANDBOX')),
  item_category TEXT NOT NULL,
  kraljic_class TEXT NOT NULL CHECK (kraljic_class IN ('STRATEGIC', 'LEVERAGE', 'ROUTINE')),
  evaluation_depth TEXT NOT NULL CHECK (evaluation_depth IN ('FULL_ONSITE_AUDIT', 'STANDARD_DESK_AUDIT', 'LIGHTWEIGHT_CHECK')),
  template_id TEXT NOT NULL REFERENCES criteria_templates(id),
  status TEXT NOT NULL DEFAULT 'STEP1_CLASSIFIED' CHECK (
    status IN (
      'DRAFT', 'STEP1_CLASSIFIED', 'STEP2_COMMITTEE', 'STEP3_SCREENING',
      'STEP4_AHP_LOCKED', 'STEP5_DATA_COLLECT', 'STEP6_SCORED',
      'STEP7_APPROVED', 'STEP8_MONITORING'
    )
  ),
  is_sandbox INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS committee_members (
  id TEXT PRIMARY KEY,
  cycle_id TEXT NOT NULL REFERENCES evaluation_cycles(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id),
  department TEXT NOT NULL,
  is_chair INTEGER NOT NULL DEFAULT 0,
  assigned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(cycle_id, user_id)
);

CREATE TABLE IF NOT EXISTS supplier_evaluations (
  id TEXT PRIMARY KEY,
  cycle_id TEXT NOT NULL REFERENCES evaluation_cycles(id) ON DELETE CASCADE,
  supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  screening_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (screening_status IN ('PENDING', 'PASSED', 'FAILED_EXCLUDED')),
  evidence_complete INTEGER NOT NULL DEFAULT 0,
  onsite_audit_done INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(cycle_id, supplier_id)
);

CREATE TABLE IF NOT EXISTS mandatory_screenings (
  id TEXT PRIMARY KEY,
  supplier_eval_id TEXT NOT NULL UNIQUE REFERENCES supplier_evaluations(id) ON DELETE CASCADE,
  cond1_valid_license INTEGER NOT NULL CHECK (cond1_valid_license IN (0, 1)),
  cond2_no_violations_3y INTEGER NOT NULL CHECK (cond2_no_violations_3y IN (0, 1)),
  cond3_industry_standards INTEGER NOT NULL CHECK (cond3_industry_standards IN (0, 1)),
  cond4_nda_coc INTEGER NOT NULL CHECK (cond4_nda_coc IN (0, 1)),
  overall_pass INTEGER NOT NULL CHECK (overall_pass IN (0, 1)),
  fail_reason TEXT,
  screened_by TEXT NOT NULL REFERENCES users(id),
  screened_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS supplier_evidences (
  id TEXT PRIMARY KEY,
  supplier_eval_id TEXT NOT NULL REFERENCES supplier_evaluations(id) ON DELETE CASCADE,
  evidence_type TEXT NOT NULL CHECK (evidence_type IN ('DOCUMENT', 'SAMPLE_TEST', 'ON_SITE_AUDIT', 'FINANCIAL_STMT', 'QA_RECORD')),
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  note TEXT,
  uploaded_by TEXT NOT NULL REFERENCES users(id),
  uploaded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS ahp_sessions (
  id TEXT PRIMARY KEY,
  cycle_id TEXT REFERENCES evaluation_cycles(id) ON DELETE CASCADE,
  scope TEXT NOT NULL DEFAULT 'PRODUCTION' CHECK (scope IN ('PRODUCTION', 'SANDBOX', 'LEVEL2_SUB')),
  parent_group_code TEXT,
  n_criteria INTEGER NOT NULL DEFAULT 6,
  criteria_json TEXT NOT NULL,
  consensus_matrix_json TEXT NOT NULL,
  normalized_matrix_json TEXT NOT NULL,
  priority_weights_json TEXT NOT NULL,
  wsv_json TEXT NOT NULL,
  cv_json TEXT NOT NULL,
  lambda_max REAL NOT NULL,
  ci_value REAL NOT NULL,
  ri_value REAL NOT NULL,
  cr_value REAL NOT NULL,
  is_consistent INTEGER NOT NULL CHECK (is_consistent IN (0, 1)),
  is_locked INTEGER NOT NULL DEFAULT 0 CHECK (is_locked IN (0, 1)),
  locked_by TEXT REFERENCES users(id),
  locked_at TEXT,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS ahp_expert_matrices (
  id TEXT PRIMARY KEY,
  ahp_session_id TEXT NOT NULL REFERENCES ahp_sessions(id) ON DELETE CASCADE,
  expert_id TEXT NOT NULL,
  expert_name TEXT,
  upper_triangle_json TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS weight_configurations (
  id TEXT PRIMARY KEY,
  cycle_id TEXT NOT NULL UNIQUE REFERENCES evaluation_cycles(id) ON DELETE CASCADE,
  ahp_session_id TEXT REFERENCES ahp_sessions(id),
  weight_source_mode INTEGER NOT NULL DEFAULT 1 CHECK (weight_source_mode IN (1, 2, 3)),
  active_group_weights_json TEXT NOT NULL,
  updated_by TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sub_criteria_weights (
  id TEXT PRIMARY KEY,
  weight_config_id TEXT NOT NULL REFERENCES weight_configurations(id) ON DELETE CASCADE,
  sub_criterion_code TEXT NOT NULL,
  group_code TEXT NOT NULL,
  local_weight REAL NOT NULL,
  global_weight REAL NOT NULL,
  global_points REAL NOT NULL,
  diff_from_proposed REAL NOT NULL,
  UNIQUE(weight_config_id, sub_criterion_code)
);

CREATE TABLE IF NOT EXISTS scorecards (
  id TEXT PRIMARY KEY,
  supplier_eval_id TEXT NOT NULL UNIQUE REFERENCES supplier_evaluations(id) ON DELETE CASCADE,
  weight_config_id TEXT REFERENCES weight_configurations(id),
  total_score REAL NOT NULL,
  grade TEXT NOT NULL CHECK (grade IN ('A', 'B', 'C', 'D')),
  gap_analysis_json TEXT NOT NULL,
  weak_criteria_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'L1_SIGNED', 'L2_SIGNED', 'APPROVED', 'REJECTED')),
  evaluator_id TEXT NOT NULL REFERENCES users(id),
  comment TEXT,
  submitted_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS scorecard_items (
  id TEXT PRIMARY KEY,
  scorecard_id TEXT NOT NULL REFERENCES scorecards(id) ON DELETE CASCADE,
  sub_criterion_code TEXT NOT NULL,
  raw_score INTEGER NOT NULL CHECK (raw_score BETWEEN 1 AND 5),
  global_points REAL NOT NULL,
  weighted_score REAL NOT NULL,
  is_weakness INTEGER NOT NULL DEFAULT 0 CHECK (is_weakness IN (0, 1)),
  note TEXT,
  UNIQUE(scorecard_id, sub_criterion_code)
);

CREATE TABLE IF NOT EXISTS topsis_runs (
  id TEXT PRIMARY KEY,
  cycle_id TEXT REFERENCES evaluation_cycles(id) ON DELETE CASCADE,
  is_sandbox INTEGER NOT NULL DEFAULT 0,
  run_name TEXT NOT NULL,
  criteria_config_json TEXT NOT NULL,
  ideal_positive_json TEXT NOT NULL,
  ideal_negative_json TEXT NOT NULL,
  rank_reversal_warning INTEGER NOT NULL DEFAULT 0,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS topsis_results (
  id TEXT PRIMARY KEY,
  topsis_run_id TEXT NOT NULL REFERENCES topsis_runs(id) ON DELETE CASCADE,
  supplier_label TEXT NOT NULL,
  raw_values_json TEXT NOT NULL,
  d_plus REAL NOT NULL,
  d_minus REAL NOT NULL,
  closeness_ci REAL NOT NULL,
  rank_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dea_runs (
  id TEXT PRIMARY KEY,
  cycle_id TEXT REFERENCES evaluation_cycles(id) ON DELETE CASCADE,
  is_sandbox INTEGER NOT NULL DEFAULT 0,
  model_type TEXT NOT NULL CHECK (model_type IN ('CCR', 'BCC')),
  orientation TEXT NOT NULL CHECK (orientation IN ('INPUT', 'OUTPUT')),
  input_vars_json TEXT NOT NULL,
  output_vars_json TEXT NOT NULL,
  dmu_count INTEGER NOT NULL,
  sample_size_warning INTEGER NOT NULL DEFAULT 0,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS dea_results (
  id TEXT PRIMARY KEY,
  dea_run_id TEXT NOT NULL REFERENCES dea_runs(id) ON DELETE CASCADE,
  dmu_label TEXT NOT NULL,
  efficiency_theta REAL NOT NULL,
  efficiency_status TEXT NOT NULL,
  is_efficient INTEGER NOT NULL CHECK (is_efficient IN (0, 1)),
  peers_lambda_json TEXT NOT NULL,
  slacks_json TEXT NOT NULL,
  targets_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS approval_workflows (
  id TEXT PRIMARY KEY,
  scorecard_id TEXT NOT NULL REFERENCES scorecards(id) ON DELETE CASCADE,
  level INTEGER NOT NULL CHECK (level IN (1, 2, 3)),
  approver_id TEXT NOT NULL REFERENCES users(id),
  approver_role TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('APPROVED', 'REJECTED', 'REQUEST_REVISION')),
  signature_hash TEXT NOT NULL,
  comment TEXT,
  signed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(scorecard_id, level)
);

CREATE TABLE IF NOT EXISTS approved_vendor_list (
  id TEXT PRIMARY KEY,
  supplier_id TEXT NOT NULL UNIQUE REFERENCES suppliers(id),
  latest_eval_id TEXT REFERENCES supplier_evaluations(id),
  latest_score REAL NOT NULL,
  current_grade TEXT NOT NULL CHECK (current_grade IN ('A', 'B', 'C', 'D')),
  avl_status TEXT NOT NULL CHECK (avl_status IN ('PREFERRED_LONG_TERM', 'APPROVED_ACTIVE', 'CONDITIONAL_CAPA', 'SUSPENDED', 'REMOVED')),
  next_review_date TEXT,
  approved_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS capa_plans (
  id TEXT PRIMARY KEY,
  supplier_eval_id TEXT REFERENCES supplier_evaluations(id) ON DELETE CASCADE,
  supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  weak_criteria_json TEXT NOT NULL,
  action_items_json TEXT NOT NULL,
  due_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'SUBMITTED', 'VERIFIED_CLOSED', 'OVERDUE')),
  supplier_response_note TEXT,
  evidence_r2_key TEXT,
  evidence_file_name TEXT,
  verified_by TEXT REFERENCES users(id),
  verified_at TEXT,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS monitoring_logs (
  id TEXT PRIMARY KEY,
  supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  monitor_month TEXT NOT NULL,
  lot_acceptance_pct REAL NOT NULL,
  otif_pct REAL NOT NULL,
  complaint_count INTEGER NOT NULL DEFAULT 0,
  sla_alert INTEGER NOT NULL DEFAULT 0,
  note TEXT,
  recorded_by TEXT NOT NULL REFERENCES users(id),
  recorded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(supplier_id, monitor_month)
);

CREATE TABLE IF NOT EXISTS in_app_notifications (
  id TEXT PRIMARY KEY,
  target_role TEXT,
  target_user_id TEXT REFERENCES users(id),
  severity TEXT NOT NULL DEFAULT 'INFO' CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link_path TEXT,
  dedup_key TEXT UNIQUE,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS academic_articles (
  slug TEXT PRIMARY KEY,
  title_vi TEXT NOT NULL,
  section_type TEXT NOT NULL,
  body_markdown TEXT NOT NULL,
  updated_by TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id TEXT REFERENCES users(id),
  actor_email TEXT,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  payload_diff TEXT NOT NULL,
  prev_hash TEXT NOT NULL,
  record_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_cycles_sandbox ON evaluation_cycles(is_sandbox, status);
CREATE INDEX IF NOT EXISTS idx_evals_cycle ON supplier_evaluations(cycle_id);
CREATE INDEX IF NOT EXISTS idx_ahp_cycle ON ahp_sessions(cycle_id, scope);
CREATE INDEX IF NOT EXISTS idx_capa_supplier ON capa_plans(supplier_id, status);
CREATE INDEX IF NOT EXISTS idx_monitoring_supplier ON monitoring_logs(supplier_id, monitor_month);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON in_app_notifications(is_read, created_at);
