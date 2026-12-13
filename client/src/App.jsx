import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppStateProvider } from './context/AppStateContext';
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';

import { OverviewPage } from './pages/dashboard/OverviewPage';
import { DiscoverStartupsPage } from './pages/dashboard/DiscoverStartupsPage';
import { StartupDatabasePage } from './pages/dashboard/StartupDatabasePage';
import { CompanyIntelligencePage } from './pages/dashboard/CompanyIntelligencePage';
import { OpportunitiesPage } from './pages/dashboard/OpportunitiesPage';
import { OutreachStudioPage } from './pages/dashboard/OutreachStudioPage';
import { SavedCompaniesPage } from './pages/dashboard/SavedCompaniesPage';
import { ProfilePage } from './pages/dashboard/ProfilePage';
import { AnalyticsPage } from './pages/dashboard/AnalyticsPage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { NotFoundPage } from './pages/dashboard/NotFoundPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppStateProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Marketing & Auth Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Protected Application Workspace */}
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<OverviewPage />} />
                <Route path="discover" element={<DiscoverStartupsPage />} />
                <Route path="database" element={<StartupDatabasePage />} />
                <Route path="companies/:id" element={<CompanyIntelligencePage />} />
                <Route path="opportunities" element={<OpportunitiesPage />} />
                <Route path="outreach" element={<OutreachStudioPage />} />
                <Route path="saved" element={<SavedCompaniesPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </AppStateProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
