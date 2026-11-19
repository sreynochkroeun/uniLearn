import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  Award,
  PlusCircle,
  FileCheck2,
  Users,
  Settings,
  LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();

  const getLinks = () => {
    if (user?.role === 'ROLE_ADMIN') {
      return [
        { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
        { to: '/admin/users', label: 'Manage Users', icon: Users },
        { to: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
      ];
    }
    if (user?.role === 'ROLE_TEACHER') {
      return [
        { to: '/teacher', label: 'My Courses', icon: BookOpen },
        { to: '/teacher/submissions', label: 'Submissions & Grading', icon: FileCheck2 },
      ];
    }
    // Default to Student
    return [
      { to: '/dashboard', label: 'My Enrolled Courses', icon: GraduationCap },
      { to: '/courses', label: 'Course Catalog', icon: BookOpen },
      { to: '/grades', label: 'My Grades', icon: Award },
      { to: '/ai-assistant', label: 'AI Learning Tutor', icon: Sparkles, badge: 'AI' },
    ];
  };

  const links = getLinks();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex shrink-0">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3 mb-3">
          {user?.role === 'ROLE_ADMIN' ? 'Administration' : user?.role === 'ROLE_TEACHER' ? 'Instructor Portal' : 'Student Menu'}
        </div>
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/dashboard' || link.to === '/teacher' || link.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-purple-100 text-purple-700">
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-xs text-blue-900">
        <div className="font-semibold flex items-center gap-1.5 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          uniLearn AI Tutor
        </div>
        <p className="text-blue-700/90 text-[11px] leading-relaxed">
          Need help with course materials or assignments? Ask questions in any course.
        </p>
      </div>
    </aside>
  );
};
