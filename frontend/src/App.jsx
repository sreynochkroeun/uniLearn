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
import { StudentMyCoursesPage } from './pages/student/StudentMyCoursesPage';
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage';
import { CreateCoursePage } from './pages/teacher/CreateCoursePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AcademicPlaceholderPage } from './pages/common/AcademicPlaceholderPage';
import {
  FileCheck2,
  Award,
  BarChart3,
  FolderGit2,
  Users,
  Landmark,
  Settings
} from 'lucide-react';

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
                path="/student/assignments"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <AcademicPlaceholderPage
                      title="Assignments & Coursework"
                      category="Student Portal"
                      icon={FileCheck2}
                      description="Track homework deadlines, submit coursework materials, and review instructor grades."
                      actionTo="/dashboard"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/exams"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <AcademicPlaceholderPage
                      title="Midterm & Final Exams"
                      category="Student Portal"
                      icon={Award}
                      description="View upcoming exam schedules, prerequisite requirements, and take formal midterm and final examinations."
                      actionTo="/dashboard"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/grades"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                    <AcademicPlaceholderPage
                      title="Results & Academic Grades"
                      category="Student Portal"
                      icon={BarChart3}
                      description="Official semester grade reports, completed quiz evaluations, and credit progress."
                      actionTo="/dashboard"
                    />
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
              <Route
                path="/teacher/materials"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="Learning Materials & Syllabus Repository"
                      category="Instructor Portal"
                      icon={FolderGit2}
                      description="Manage and organize lecture slides, reference documents, and lab guides across your assigned courses."
                      actionTo="/teacher"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/assignments"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="Assignment Management"
                      category="Instructor Portal"
                      icon={FileCheck2}
                      description="Create homework prompts, set submission deadlines, and evaluate student work."
                      actionTo="/teacher"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/exams"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="Exam & Assessment Manager"
                      category="Instructor Portal"
                      icon={Award}
                      description="Create Midterm and Final Exams, specify lesson unlock prerequisites, and inspect submissions."
                      actionTo="/teacher"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/students"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="Enrolled Students Roster"
                      category="Instructor Portal"
                      icon={Users}
                      description="Inspect student attendance, participation rates, and lesson completion status across your classes."
                      actionTo="/teacher"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/grades"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_TEACHER', 'ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="Grades & Results Gradebook"
                      category="Instructor Portal"
                      icon={BarChart3}
                      description="Consolidated grading sheet for quizzes, midterm, and final exam scores with export capability."
                      actionTo="/teacher"
                    />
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
              <Route
                path="/admin/academic"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="Academic Management"
                      category="Administrative Panel"
                      icon={Landmark}
                      description="Manage academic calendar, terms (e.g. 20261), faculty departments, and curricula."
                      actionTo="/admin"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="Reports & Analytics"
                      category="Administrative Panel"
                      icon={BarChart3}
                      description="Campus-wide enrollment figures, grade distributions, and instructor teaching loads."
                      actionTo="/admin"
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AcademicPlaceholderPage
                      title="System Settings"
                      category="Administrative Panel"
                      icon={Settings}
                      description="Institutional configurations, authentication rules, automated ID sequencing, and database backups."
                      actionTo="/admin"
                    />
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
