import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  Award,
  BarChart3,
  FolderGit2,
  Users,
  UserCheck,
  GraduationCap,
  Landmark,
  Settings,
  User,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ collapsed = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getSidebarSections = () => {
    if (user?.role === 'ROLE_ADMIN') {
      return [
        {
          title: 'MENU',
          items: [
            { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
            { to: '/admin/users', label: 'User Management', icon: Users },
            { to: '/admin/teachers', label: 'Teacher Management', icon: UserCheck },
            { to: '/courses', label: 'Course Management', icon: BookOpen },
            { to: '/admin/students', label: 'Student Management', icon: GraduationCap },
            { to: '/admin/academic', label: 'Academic Management', icon: Landmark },
            { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
          ],
        },
        {
          title: 'SYSTEM',
          items: [
            { to: '/admin/settings', label: 'System Settings', icon: Settings },
            { to: '/profile', label: 'Profile', icon: User },
            { isLogout: true, label: 'Logout', icon: LogOut },
          ],
        },
      ];
    }

    if (user?.role === 'ROLE_TEACHER') {
      return [
        {
          title: 'MENU',
          items: [
            { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
            { to: '/teacher', label: 'My Courses', icon: BookOpen },
            { to: '/teacher/materials', label: 'Learning Materials', icon: FolderGit2 },
            { to: '/teacher/assignments', label: 'Assignments', icon: FileCheck2 },
            { to: '/teacher/exams', label: 'Exams', icon: Award },
            { to: '/teacher/students', label: 'Students', icon: Users },
            { to: '/teacher/grades', label: 'Grades & Results', icon: BarChart3 },
          ],
        },
        {
          title: 'OTHER',
          items: [
            { to: '/profile', label: 'Profile', icon: User },
            { to: '/settings', label: 'Settings', icon: Settings },
            { isLogout: true, label: 'Logout', icon: LogOut },
          ],
        },
      ];
    }

    // Default: Student
    return [
      {
        title: 'MENU',
        items: [
          { to: '/dashboard', label: 'Home', icon: Home },
          { to: '/student/my-courses', label: 'My Courses', icon: BookOpen },
          { to: '/student/assignments', label: 'Assignments', icon: FileCheck2 },
          { to: '/student/exams', label: 'Exams', icon: Award },
          { to: '/student/grades', label: 'Results & Grades', icon: BarChart3 },
        ],
      },
      {
        title: 'OTHER',
        items: [
          { to: '/profile', label: 'Profile', icon: User },
          { to: '/settings', label: 'Settings', icon: Settings },
          { isLogout: true, label: 'Logout', icon: LogOut },
        ],
      },
    ];
  };

  const sections = getSidebarSections();

  return (
    <aside
      className={`${
        collapsed ? 'w-16 p-2' : 'w-64 p-4'
      } bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] flex flex-col justify-between hidden md:flex shrink-0 transition-all duration-200`}
    >
      <div className="flex-1 overflow-y-auto pr-1">
        {sections.map((section, sIdx) => (
          <div key={section.title || sIdx} className="mb-5">
            {/* Section Header */}
            {!collapsed && (
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-3 mb-1.5">
                {section.title}
              </div>
            )}
            {collapsed && sIdx > 0 && (
              <div className="w-8 h-px bg-slate-200 my-2 mx-auto" />
            )}

            <nav className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;

                if (item.isLogout) {
                  return (
                    <button
                      key="logout-action"
                      type="button"
                      onClick={handleLogout}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center ${
                        collapsed ? 'justify-center px-2 py-2.5' : 'justify-start px-3 py-2'
                      } rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4'}`} />
                        {!collapsed && <span>{item.label}</span>}
                      </div>
                    </button>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    end={item.to === '/dashboard' || item.to === '/teacher' || item.to === '/admin'}
                    className={({ isActive }) =>
                      `flex items-center ${
                        collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
                      } rounded-lg text-xs font-semibold transition ${
                        isActive
                          ? 'bg-blue-50 text-blue-800 font-bold border-l-4 border-blue-700 rounded-l-none'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4'}`} />
                      {!collapsed && <span>{item.label}</span>}
                    </div>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* AI Assistant Callout Box (Hidden when collapsed) */}
      {!collapsed && (
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 mt-4">
          <div className="font-bold flex items-center gap-1.5 text-slate-800 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            AI Learning Assistant
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Directly ask questions about syllabus, notes, or coursework inside any course.
          </p>
        </div>
      )}
    </aside>
  );
};
