import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Authentic University Auth Gateway
import { AuthPage } from './pages/auth/AuthPage';
import { CourseCatalogPage } from './pages/common/CourseCatalogPage';
import { CourseDetailPage } from './pages/common/CourseDetailPage';
import { ProfilePage } from './pages/common/ProfilePage';
import { NotFoundPage } from './pages/common/NotFoundPage';

// Dashboards & Courses
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage';
import { CreateCoursePage } from './pages/teacher/CreateCoursePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

// Root redirect handler based on authentication state
const RootGateway = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-8 h-8 border-2 border-blue-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    if (user?.role === 'ROLE_ADMIN') return <Navigate to="/admin" replace />;
    if (user?.role === 'ROLE_TEACHER') return <Navigate to="/teacher" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  // Not authenticated: Show ONLY the form at the start (no top navbar or footer)
  return <AuthPage initialMode="login" />;
};

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Routes>
            {/* Standalone Authentication Gateway (No top header or navbar) */}
            <Route path="/" element={<RootGateway />} />
            <Route path="/login" element={<AuthPage initialMode="login" />} />
            <Route path="/register" element={<AuthPage initialMode="register" />} />
            
            {/* Main Application with Navbar, Sidebar, and Footer */}
            <Route element={<MainLayout />}>
              {/* Academic Course Directory & Syllabus */}
              <Route path="/courses" element={<CourseCatalogPage />} />
              <Route path="/courses/:id" element={<CourseDetailPage />} />

              {/* Student Portal */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <StudentDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Faculty / Teacher Portal */}
              <Route
                path="/teacher"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <TeacherDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/courses/new"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <CreateCoursePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Portal */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />

              {/* User Profile */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT', 'ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
