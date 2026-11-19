import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserCheck, BookOpen, ShieldCheck, AlertCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AuthPage = ({ initialMode = 'login' }) => {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [role, setRole] = useState('ROLE_STUDENT'); // 'ROLE_STUDENT' | 'ROLE_TEACHER' | 'ROLE_ADMIN'

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentOrStaffId, setStudentOrStaffId] = useState('');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Quick helper for evaluation demo
  const handleQuickDemo = (demoRole) => {
    setRole(demoRole);
    setMode('login');
    setError('');
    if (demoRole === 'ROLE_STUDENT') {
      setEmail('student@unilearn.edu');
      setPassword('password123');
    } else if (demoRole === 'ROLE_TEACHER') {
      setEmail('teacher@unilearn.edu');
      setPassword('password123');
    } else if (demoRole === 'ROLE_ADMIN') {
      setEmail('admin@unilearn.edu');
      setPassword('admin123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const user = await login(email, password);
        redirectUser(user.role);
      } else {
        const user = await register(name, email, password, role);
        redirectUser(user.role);
      }
    } catch (err) {
      setError(
        err?.message ||
          (mode === 'login'
            ? 'Authentication failed. Please check your credentials.'
            : 'Registration failed.')
      );
    } finally {
      setLoading(false);
    }
  };

  const redirectUser = (userRole) => {
    const from = location.state?.from?.pathname;
    if (from) {
      navigate(from, { replace: true });
    } else if (userRole === 'ROLE_ADMIN') {
      navigate('/admin', { replace: true });
    } else if (userRole === 'ROLE_TEACHER') {
      navigate('/teacher', { replace: true });
    } else {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center py-10 px-4">
      <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10">
        
        {/* Top Tabs: Portal Sign In / Account Registration */}
        <div className="flex border-b border-slate-200 mb-7">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`pb-3.5 px-6 text-sm font-semibold border-b-2 transition ${
              mode === 'login'
                ? 'border-blue-700 text-blue-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Portal Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`pb-3.5 px-6 text-sm font-semibold border-b-2 transition ${
              mode === 'register'
                ? 'border-blue-700 text-blue-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Account Registration
          </button>
        </div>

        {/* Role Selection Segmented Bar */}
        <div className="mb-6">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2.5">
            Select Your Role / Đối tượng đăng nhập:
          </label>
          <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setRole('ROLE_STUDENT')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
                role === 'ROLE_STUDENT'
                  ? 'bg-white text-blue-800 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole('ROLE_TEACHER')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
                role === 'ROLE_TEACHER'
                  ? 'bg-white text-blue-800 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Instructor
            </button>
            <button
              type="button"
              onClick={() => setRole('ROLE_ADMIN')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
                role === 'ROLE_ADMIN'
                  ? 'bg-white text-blue-800 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-red-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Registration Fields */}
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name / Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nguyen Van A"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {role === 'ROLE_STUDENT' ? 'Student ID (Mã SV)' : 'Faculty Code (Mã CB)'}
                  </label>
                  <input
                    type="text"
                    value={studentOrStaffId}
                    onChange={(e) => setStudentOrStaffId(e.target.value)}
                    placeholder={role === 'ROLE_STUDENT' ? '20210001' : 'CB-1042'}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Faculty / Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="School of Information & Comm"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Academic Email / Email trường <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === 'ROLE_STUDENT' ? 'student@unilearn.edu' : 'lecturer@unilearn.edu'}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password / Mật khẩu <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3 px-4 bg-blue-800 hover:bg-blue-900 disabled:bg-blue-400 text-white font-semibold rounded-lg shadow-xs transition flex items-center justify-center gap-2 text-sm"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : mode === 'login' ? (
              `Sign in as ${role === 'ROLE_ADMIN' ? 'Administrator' : role === 'ROLE_TEACHER' ? 'Instructor' : 'Student'}`
            ) : (
              `Register ${role === 'ROLE_ADMIN' ? 'Administrator' : role === 'ROLE_TEACHER' ? 'Instructor' : 'Student'} Account`
            )}
          </button>
        </form>

        {/* Subtle Quick Demo Bar for Testing / Evaluation */}
        <div className="mt-8 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 font-medium text-slate-600">
            <KeyRound className="w-3.5 h-3.5 text-blue-700" />
            <span>Evaluation demo accounts:</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickDemo('ROLE_STUDENT')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded text-[11px] transition"
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('ROLE_TEACHER')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded text-[11px] transition"
            >
              Instructor
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('ROLE_ADMIN')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded text-[11px] transition"
            >
              Admin
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
