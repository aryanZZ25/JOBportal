import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import HomePage from "./pages/HomePage";
import JobsPage from "./pages/JobsPage";
import JobDetailPage from "./pages/JobDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import ApplicationsPage from "./pages/ApplicationsPage";
import CompaniesPage from "./pages/recruiter/CompaniesPage";
import CompanyEditPage from "./pages/recruiter/CompanyEditPage";
import RecruiterJobsPage from "./pages/recruiter/RecruiterJobsPage";
import PostJobPage from "./pages/recruiter/PostJobPage";
import JobApplicantsPage from "./pages/recruiter/JobApplicantsPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminJobsPage from "./pages/admin/AdminJobsPage";
import AdminCompaniesPage from "./pages/admin/AdminCompaniesPage";
import Card from "./components/common/Card";
import Button from "./components/common/Button";
import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <Card className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-lg font-semibold text-gray-900">Page not found</h1>
      <p className="mt-1.5 text-sm text-gray-600">
        The page you requested does not exist.
      </p>
      <Link to="/" className="mt-4 inline-block">
        <Button size="sm">Return home</Button>
      </Link>
    </Card>
  );
}

/**
 * Root application router with role-based route protection.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/signup" element={<Navigate to="/register" replace />} />

            {/* Job seeker (student) routes */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/applications"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <ApplicationsPage />
                </ProtectedRoute>
              }
            />

            {/* Recruiter routes */}
            <Route
              path="/recruiter/companies"
              element={
                <ProtectedRoute allowedRoles={["recruiter"]}>
                  <CompaniesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/companies/:id"
              element={
                <ProtectedRoute allowedRoles={["recruiter"]}>
                  <CompanyEditPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/jobs"
              element={
                <ProtectedRoute allowedRoles={["recruiter"]}>
                  <RecruiterJobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/jobs/new"
              element={
                <ProtectedRoute allowedRoles={["recruiter"]}>
                  <PostJobPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/jobs/:id/edit"
              element={
                <ProtectedRoute allowedRoles={["recruiter"]}>
                  <PostJobPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/jobs/:id/applicants"
              element={
                <ProtectedRoute allowedRoles={["recruiter"]}>
                  <JobApplicantsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/jobs"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminJobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/companies"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminCompaniesPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </MainLayout>
        <Toaster position="top-right" richColors closeButton />
      </BrowserRouter>
    </AuthProvider>
  );
}
