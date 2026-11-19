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
  LayoutDashboard,
  CalendarCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();

  const getLinks = () => {
    if (user?.role === 'ROLE_ADMIN') {
      return [
        { to: '/admin', label: 'System Overview', icon: LayoutDashboard },
        { to: '/admin/users', label: 'Account Directory', icon: Users },
        { to: '/admin/courses', label: 'Curriculum & Courses', icon: BookOpen },
      ];
    }
    if (user?.role === 'ROLE_TEACHER') {
      return [
        { to: '/teacher', label: 'Assigned Courses', icon: BookOpen },
        { to: '/teacher/submissions', label: 'Grading & Submissions', icon: FileCheck2 },
      ];
    }
    // Default to Student
    return [
      { to: '/dashboard', label: 'Enrolled Courses', icon: GraduationCap },
      { to: '/courses', label: 'Course Directory', icon: BookOpen },
      { to: '/grades', label: 'Grades & Academic Progress', icon: Award },
      { to: '/ai-assistant', label: 'AI Course Tutor', icon: Sparkles, badge: 'AI' },
    ];
  };

  const links = getLinks();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex shrink-0">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-3">
          {user?.role === 'ROLE_ADMIN' ? 'Administration Panel' : user?.role === 'ROLE_TEACHER' ? 'Instructor Portal' : 'Student Portal'}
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
                  `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-800 font-bold border-l-4 border-blue-700 rounded-l-none'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-purple-100 text-purple-700">
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
        <div className="font-bold flex items-center gap-1.5 text-slate-800 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-blue-700" />
          AI Learning Assistant
        </div>
        <p className="text-slate-500 text-[11px] leading-relaxed">
          Ask questions about lecture notes, syllabus, or assignments directly within any enrolled course.
        </p>
      </div>
    </aside>
  );
};
