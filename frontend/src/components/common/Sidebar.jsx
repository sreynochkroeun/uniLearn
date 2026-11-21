import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  Award,
  FileCheck2,
  Users,
  LayoutDashboard,
  PlusCircle,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const Sidebar = ({ collapsed = false }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const getLinks = () => {
    if (user?.role === 'ROLE_ADMIN') {
      return [
        { to: '/admin', label: t.sidebarSystemOverview, icon: LayoutDashboard },
        { to: '/admin/users', label: t.sidebarAccountDirectory, icon: Users },
        { to: '/courses', label: t.sidebarCurriculumCourses, icon: BookOpen },
        { to: '/profile', label: 'My Profile', icon: User },
      ];
    }
    if (user?.role === 'ROLE_TEACHER') {
      return [
        { to: '/teacher', label: t.sidebarAssignedCourses, icon: BookOpen },
        { to: '/teacher/courses/new', label: t.sidebarCreateCourse, icon: PlusCircle },
        { to: '/courses', label: t.sidebarCourseDirectory, icon: BookOpen },
        { to: '/profile', label: 'My Profile', icon: User },
      ];
    }
    // Default to Student
    return [
      { to: '/dashboard', label: t.sidebarEnrolledCourses, icon: GraduationCap },
      { to: '/courses', label: t.sidebarCourseDirectory, icon: BookOpen },
      { to: '/grades', label: t.sidebarGrades, icon: Award },
      { to: '/ai-assistant', label: t.sidebarAiTutor, icon: Sparkles, badge: 'AI' },
      { to: '/profile', label: 'My Profile', icon: User },
    ];
  };

  const links = getLinks();

  return (
    <aside
      className={`${
        collapsed ? 'w-16 p-2' : 'w-64 p-4'
      } bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] flex flex-col justify-between hidden md:flex shrink-0 transition-all duration-200`}
    >
      <div>
        {/* Section Header (Hidden when collapsed) */}
        {!collapsed && (
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-3">
            {user?.role === 'ROLE_ADMIN'
              ? t.sidebarAdminPanel
              : user?.role === 'ROLE_TEACHER'
              ? t.sidebarInstructorPortal
              : t.sidebarStudentPortal}
          </div>
        )}

        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                title={collapsed ? link.label : undefined}
                end={link.to === '/dashboard' || link.to === '/teacher' || link.to === '/admin'}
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
                  {!collapsed && <span>{link.label}</span>}
                </div>
                {!collapsed && link.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-purple-100 text-purple-700">
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* AI Assistant Callout Box (Hidden when collapsed) */}
      {!collapsed && (
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
          <div className="font-bold flex items-center gap-1.5 text-slate-800 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            AI Learning Assistant
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Ask questions about lecture notes, syllabus, or assignments directly within any enrolled course.
          </p>
        </div>
      )}
    </aside>
  );
};
