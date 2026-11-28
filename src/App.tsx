import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AuthProvider } from './lib/auth';
import { AcademicHubPage } from './pages/AcademicHubPage';
import { AhpWeightsPage } from './pages/AhpWeightsPage';
import { AuditAdminPage } from './pages/AuditAdminPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { MonitoringCapaPage } from './pages/MonitoringCapaPage';
import { ScorecardPage } from './pages/ScorecardPage';
import { SimulationLabPage } from './pages/SimulationLabPage';
import { WorkflowPage } from './pages/WorkflowPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<AcademicHubPage />} />
            <Route path="/ahp-weights" element={<AhpWeightsPage />} />
            <Route path="/ahp" element={<Navigate to="/ahp-weights" replace />} />
            <Route path="/simulation" element={<SimulationLabPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/workflow" element={<WorkflowPage />} />
            <Route path="/scorecard" element={<ScorecardPage />} />
            <Route path="/monitoring" element={<MonitoringCapaPage />} />
            <Route path="/audit" element={<AuditAdminPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AuthProvider>
  );
}
