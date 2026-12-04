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
import { ExamsPage } from './pages/common/ExamsPage';
import { GradesPage } from './pages/common/GradesPage';
import { NotFoundPage } from './pages/common/NotFoundPage';

// Dashboards & Courses
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentMyCoursesPage } from './pages/student/StudentMyCoursesPage';
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage';
import { TeacherStudentsPage } from './pages/teacher/TeacherStudentsPage';
import { CreateCoursePage } from './pages/teacher/CreateCoursePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { SettingsPage } from './pages/common/SettingsPage';

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Routes>
            {/* Standalone Authentication Gateway (No top header or navbar) */}
            <Route path="/" element={<AuthPage initialMode="login" />} />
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
              <Route
                path="/student/my-courses"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <StudentMyCoursesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-courses"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <StudentMyCoursesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/exams"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <ExamsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/grades"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <GradesPage />
                  </ProtectedRoute>
                }
              />

              {/* Faculty / Teacher Portal */}
              <Route
                path="/teacher"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <TeacherDashboardPage view="dashboard" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/courses"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <TeacherDashboardPage view="courses" />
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
              <Route
                path="/teacher/exams"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <ExamsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/students"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <TeacherStudentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/grades"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <GradesPage />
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
              <Route
                path="/admin/teachers"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminUsersPage initialRole="ROLE_TEACHER" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/students"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminUsersPage initialRole="ROLE_STUDENT" />
                  </ProtectedRoute>
                }
              />

              {/* User Profile & Settings */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT', 'ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT', 'ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <SettingsPage />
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
