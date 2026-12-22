import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { DashboardLayout, PublicLayout } from './components/Layouts';
import { ProtectedRoute } from './routes/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { BrowseJobsPage } from './pages/public/BrowseJobsPage';
import { JobDetailsPage } from './pages/public/JobDetailsPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';

// Shared Pages
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { AccountSettingsPage } from './pages/shared/AccountSettingsPage';

// Candidate Pages
import { CandidateDashboardPage } from './pages/candidate/CandidateDashboardPage';
import { CandidateProfilePage } from './pages/candidate/CandidateProfilePage';
import { CandidateEditProfilePage } from './pages/candidate/CandidateEditProfilePage';
import { ResumeManagementPage } from './pages/candidate/ResumeManagementPage';
import { RecommendedJobsPage } from './pages/candidate/RecommendedJobsPage';
import { SavedJobsPage } from './pages/candidate/SavedJobsPage';
import { MyApplicationsPage } from './pages/candidate/MyApplicationsPage';
import { ApplicationDetailsPage } from './pages/candidate/ApplicationDetailsPage';
import { CandidateInterviewsPage } from './pages/candidate/CandidateInterviewsPage';

// Recruiter Pages
import { RecruiterDashboardPage } from './pages/recruiter/RecruiterDashboardPage';
import { CompanyProfilePage } from './pages/recruiter/CompanyProfilePage';
import { JobFormPage } from './pages/recruiter/JobFormPage';
import { ManageJobsPage } from './pages/recruiter/ManageJobsPage';
import { ApplicantsManagementPage } from './pages/recruiter/ApplicantsManagementPage';
import { CandidateDetailsPage } from './pages/recruiter/CandidateDetailsPage';
import { RecruiterInterviewsPage } from './pages/recruiter/RecruiterInterviewsPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminApprovalsPage } from './pages/admin/AdminApprovalsPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Layout */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/jobs" element={<BrowseJobsPage />} />
              <Route path="/jobs/:id" element={<JobDetailsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>

            {/* Candidate Portal */}
            <Route
              path="/candidate"
              element={
                <ProtectedRoute allowedRoles={['CANDIDATE']}>
                  <DashboardLayout role="CANDIDATE" />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<CandidateDashboardPage />} />
              <Route path="profile" element={<CandidateProfilePage />} />
              <Route path="profile/edit" element={<CandidateEditProfilePage />} />
              <Route path="resumes" element={<ResumeManagementPage />} />
              <Route path="jobs" element={<BrowseJobsPage insideDashboard />} />
              <Route path="recommended" element={<RecommendedJobsPage />} />
              <Route path="saved" element={<SavedJobsPage />} />
              <Route path="applications" element={<MyApplicationsPage />} />
              <Route path="applications/:id" element={<ApplicationDetailsPage />} />
              <Route path="interviews" element={<CandidateInterviewsPage />} />
              <Route path="notifications" element={<NotificationsPage role="CANDIDATE" />} />
              <Route path="settings" element={<AccountSettingsPage role="CANDIDATE" />} />
            </Route>

            {/* Recruiter Portal */}
            <Route
              path="/recruiter"
              element={
                <ProtectedRoute allowedRoles={['RECRUITER']}>
                  <DashboardLayout role="RECRUITER" />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<RecruiterDashboardPage />} />
              <Route path="company" element={<CompanyProfilePage />} />
              <Route path="company/edit" element={<CompanyProfilePage editMode />} />
              <Route path="jobs/new" element={<JobFormPage />} />
              <Route path="jobs" element={<ManageJobsPage />} />
              <Route path="jobs/:id/edit" element={<JobFormPage />} />
              <Route path="applicants" element={<ApplicantsManagementPage />} />
              <Route path="candidates/:id" element={<CandidateDetailsPage />} />
              <Route path="interviews" element={<RecruiterInterviewsPage />} />
              <Route path="notifications" element={<NotificationsPage role="RECRUITER" />} />
              <Route path="settings" element={<AccountSettingsPage role="RECRUITER" />} />
            </Route>

            {/* Admin Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <DashboardLayout role="ADMIN" />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="users" element={<AdminUsersPage title="User Management" />} />
              <Route path="candidates" element={<AdminUsersPage fixedRole="CANDIDATE" title="Candidate Management" />} />
              <Route path="recruiters" element={<AdminUsersPage fixedRole="RECRUITER" title="Recruiter Management" />} />
              <Route path="approvals" element={<AdminApprovalsPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="analytics" element={<AdminDashboardPage analyticsOnly />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
