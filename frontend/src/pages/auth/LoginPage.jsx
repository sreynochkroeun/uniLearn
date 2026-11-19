import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, LogIn, AlertCircle, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'ROLE_ADMIN') {
        navigate('/admin', { replace: true });
      } else if (user.role === 'ROLE_TEACHER') {
        navigate('/teacher', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 p-8 bg-white rounded-2xl border border-slate-200 shadow-sm">
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto rounded-xl bg-blue-700 flex items-center justify-center text-white mb-3 shadow-xs">
          <GraduationCap className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">University Portal Login</h2>
        <p className="text-slate-500 text-xs mt-1">Sign in with your registered academic account</p>
      </div>

      {/* Demo Credentials Quick-Fill (Helpful for Project Evaluation) */}
      <div className="mb-6 p-3 bg-slate-50 border border-slate-200 rounded-xl">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5 text-blue-700" />
          Quick Demo Accounts (For Evaluation)
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => handleDemoFill('student@unilearn.edu', 'password123')}
            className="py-1.5 px-2 bg-white hover:bg-blue-50 border border-slate-200 rounded font-medium text-slate-700 hover:text-blue-700 hover:border-blue-300 transition text-center"
          >
            🎓 Student
          </button>
          <button
            type="button"
            onClick={() => handleDemoFill('teacher@unilearn.edu', 'password123')}
            className="py-1.5 px-2 bg-white hover:bg-emerald-50 border border-slate-200 rounded font-medium text-slate-700 hover:text-emerald-700 hover:border-emerald-300 transition text-center"
          >
            🧑‍🏫 Teacher
          </button>
          <button
            type="button"
            onClick={() => handleDemoFill('admin@unilearn.edu', 'admin123')}
            className="py-1.5 px-2 bg-white hover:bg-purple-50 border border-slate-200 rounded font-medium text-slate-700 hover:text-purple-700 hover:border-purple-300 transition text-center"
          >
            ⚙️ Admin
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
            Academic Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@unilearn.edu"
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600 mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:bg-white transition"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-2.5 px-4 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold rounded-lg shadow-xs transition flex items-center justify-center gap-2 text-sm"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              Sign In to Portal
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500">
        New student or faculty member?{' '}
        <Link to="/register" className="text-blue-700 font-semibold hover:underline">
          Register account
        </Link>
      </div>
    </div>
  );
};
