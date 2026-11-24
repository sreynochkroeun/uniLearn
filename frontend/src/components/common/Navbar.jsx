import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, BookOpen, LayoutDashboard, Calendar, Globe, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const Navbar = ({ onToggleSidebar }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (user?.role === 'ROLE_ADMIN') return '/admin';
    if (user?.role === 'ROLE_TEACHER') return '/teacher';
    return '/dashboard';
  };

  const getUserRoleLabel = () => {
    if (user?.role === 'ROLE_ADMIN') return t.roleAdmin;
    if (user?.role === 'ROLE_TEACHER') return t.roleInstructor;
    return t.roleStudent;
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      {/* Top Institutional Header Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-white tracking-wide">
              {t.systemName}
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="hidden sm:flex items-center gap-1.5 text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              {t.academicTerm}
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            {/* Language Switcher in Header */}
            <div className="flex items-center gap-1 bg-slate-800 rounded px-2 py-0.5 border border-slate-700">
              <Globe className="w-3 h-3 text-slate-400" />
              <button
                type="button"
                onClick={() => setLanguage('vi')}
                className={`px-1 rounded transition ${language === 'vi' ? 'text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                VI
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-1 rounded transition ${language === 'en' ? 'text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                EN
              </button>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              {t.portalActive}
            </span>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          
          {/* Left: Sandwich (Menu) Icon + Logo & University Title */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated && onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                title="Toggle Sidebar Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded bg-blue-800 flex items-center justify-center text-white shadow-2xs">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold text-slate-900 leading-none">
                  uni<span className="text-blue-800">Learn</span>
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  {t.academicPortal}
                </span>
              </div>
            </Link>
          </div>

          {/* Right Action Area */}
          <div className="flex items-center gap-3">
            <Link
              to="/courses"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-800 transition px-2.5 py-1.5 rounded hover:bg-slate-100"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-800" />
              {t.courseDirectory}
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:text-blue-800 bg-slate-100 hover:bg-slate-200 rounded transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-blue-800" />
                  {t.workspace}
                </Link>

                <div className="flex items-center gap-2">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 hover:opacity-85 transition group"
                    title="My Profile & Settings"
                  >
                    {user?.avatarUrl ? (
                      <img
                        src={`http://localhost:8080${user.avatarUrl}`}
                        alt={user?.name}
                        className="w-7 h-7 rounded-full object-cover border border-blue-300 shadow-2xs"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-xs border border-blue-200 group-hover:bg-blue-200 transition">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                    <div className="hidden md:block text-left text-xs">
                      <div className="font-semibold text-slate-800 group-hover:text-blue-800 transition leading-tight">
                        {user?.name}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                        <span>{getUserRoleLabel()}</span>
                        {user?.institutionalId && (
                          <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-50 px-1 py-0.2 rounded border border-blue-200">
                            {user.institutionalId}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  <button
                    onClick={handleLogout}
                    title={t.signOut}
                    className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded transition ml-1"
                    type="button"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 text-xs">
                <Link
                  to="/login"
                  className="px-3 py-1.5 font-semibold text-blue-800 hover:bg-blue-50 rounded transition"
                >
                  {t.signIn}
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded transition"
                >
                  {t.register}
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
