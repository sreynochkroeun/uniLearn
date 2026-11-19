import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, BookOpen, LayoutDashboard, Calendar, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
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

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      {/* Top Institutional Header Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-white tracking-wide">
              HỆ THỐNG QUẢN LÝ ĐÀO TẠO TRỰC TUYẾN (LMS)
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="hidden sm:flex items-center gap-1.5 text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              Học kỳ: 2025 - 2026
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Portal Active
            </span>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          
          {/* Logo & University Title */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded bg-blue-800 flex items-center justify-center text-white shadow-2xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-slate-900 leading-none">
                uni<span className="text-blue-800">Learn</span>
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                Academic Portal
              </span>
            </div>
          </Link>

          {/* Right Action Area */}
          <div className="flex items-center gap-3">
            <Link
              to="/courses"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-800 transition px-2.5 py-1.5 rounded hover:bg-slate-100"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-800" />
              Danh mục học phần
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:text-blue-800 bg-slate-100 hover:bg-slate-200 rounded transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-blue-800" />
                  Khu vực làm việc
                </Link>

                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-xs border border-blue-200">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="hidden md:block text-left text-xs">
                    <div className="font-semibold text-slate-800 leading-tight">{user?.name}</div>
                    <span className="text-[10px] text-slate-500">
                      {user?.role === 'ROLE_ADMIN' ? 'Quản trị viên' : user?.role === 'ROLE_TEACHER' ? 'Giảng viên' : 'Sinh viên'}
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    title="Đăng xuất"
                    className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded transition ml-1"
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
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded transition"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
