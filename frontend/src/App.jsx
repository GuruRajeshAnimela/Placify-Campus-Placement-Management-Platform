import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

import { StudentPortalShell } from './pages/student/StudentPortalShell';
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';
import { StudentResumePage } from './pages/student/StudentResumePage';
import { BrowseJobsPage } from './pages/student/BrowseJobsPage';
import { MyApplicationsPage } from './pages/student/MyApplicationsPage';
import { StudentInterviewsPage } from './pages/student/StudentInterviewsPage';
import { StudentResultsPage } from './pages/student/StudentResultsPage';

import { RecruiterPortalShell } from './pages/recruiter/RecruiterPortalShell';
import { RecruiterDashboardPage } from './pages/recruiter/RecruiterDashboardPage';
import { CompanyProfilePage } from './pages/recruiter/CompanyProfilePage';
import { ManageJobsPage } from './pages/recruiter/ManageJobsPage';
import { PostJobPage } from './pages/recruiter/PostJobPage';
import { RecruiterApplicationsPage } from './pages/recruiter/RecruiterApplicationsPage';
import { HiringWorkflowPage } from './pages/recruiter/HiringWorkflowPage';
import { RecruiterInterviewsPage } from './pages/recruiter/RecruiterInterviewsPage';
import { RecruiterResultsPage } from './pages/recruiter/RecruiterResultsPage';

import { AdminPortalShell } from './pages/admin/AdminPortalShell';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ManageStudentsPage } from './pages/admin/ManageStudentsPage';
import { ManageRecruitersPage } from './pages/admin/ManageRecruitersPage';
import { CompanyVerificationPage } from './pages/admin/CompanyVerificationPage';
import { JobApprovalsPage } from './pages/admin/JobApprovalsPage';
import { PlacementDrivesPage } from './pages/admin/PlacementDrivesPage';
import { EligibilityManagementPage } from './pages/admin/EligibilityManagementPage';
import { AdminApplicationsPage } from './pages/admin/AdminApplicationsPage';
import { PlacementMonitoringPage } from './pages/admin/PlacementMonitoringPage';
import { AdminResultsPage } from './pages/admin/AdminResultsPage';
import { ReportsPage } from './pages/admin/ReportsPage';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0F12] flex items-center justify-center text-sm text-[#8B949E]">
        Loading Placify...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'STUDENT') return <Navigate to="/student" replace />;
  if (user.role === 'RECRUITER') return <Navigate to="/recruiter" replace />;
  return <Navigate to="/admin" replace />;
}

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0F12] flex items-center justify-center text-sm text-[#8B949E]">
        Verifying session...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <HomeRedirect />;
  return children;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Student Portal */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <StudentPortalShell />
                  </ProtectedRoute>
                }
              >
                <Route index element={<StudentDashboardPage />} />
                <Route path="profile" element={<StudentProfilePage />} />
                <Route path="resume" element={<StudentResumePage />} />
                <Route path="jobs" element={<BrowseJobsPage />} />
                <Route path="applications" element={<MyApplicationsPage />} />
                <Route path="interviews" element={<StudentInterviewsPage />} />
                <Route path="results" element={<StudentResultsPage />} />
              </Route>

              {/* Recruiter Portal */}
              <Route
                path="/recruiter"
                element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <RecruiterPortalShell />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RecruiterDashboardPage />} />
                <Route path="company" element={<CompanyProfilePage />} />
                <Route path="jobs" element={<ManageJobsPage />} />
                <Route path="jobs/new" element={<PostJobPage />} />
                <Route path="applications" element={<RecruiterApplicationsPage />} />
                <Route
                  path="shortlisted"
                  element={<RecruiterApplicationsPage shortlistedOnly />}
                />
                <Route path="workflow" element={<HiringWorkflowPage />} />
                <Route path="interviews" element={<RecruiterInterviewsPage />} />
                <Route path="results" element={<RecruiterResultsPage />} />
              </Route>

              {/* Admin Portal */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminPortalShell />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="students" element={<ManageStudentsPage />} />
                <Route path="recruiters" element={<ManageRecruitersPage />} />
                <Route path="verification" element={<CompanyVerificationPage />} />
                <Route path="approvals" element={<JobApprovalsPage />} />
                <Route path="drives" element={<PlacementDrivesPage />} />
                <Route path="eligibility" element={<EligibilityManagementPage />} />
                <Route path="applications" element={<AdminApplicationsPage />} />
                <Route path="monitoring" element={<PlacementMonitoringPage />} />
                <Route path="results" element={<AdminResultsPage />} />
                <Route path="reports" element={<ReportsPage />} />
              </Route>

              <Route path="*" element={<HomeRedirect />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
