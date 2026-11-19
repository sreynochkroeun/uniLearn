import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, GraduationCap, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  const getDashboardPath = () => {
    if (user?.role === 'ROLE_ADMIN') return '/admin';
    if (user?.role === 'ROLE_TEACHER') return '/teacher';
    return '/dashboard';
  };

  return (
    <div className="space-y-16 py-6">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            AI-Powered Academic LMS
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
            Learn Without Limits, <br />
            Guided by <span className="text-blue-400">Smart AI</span>.
          </h1>

          <p className="text-blue-100/90 text-base sm:text-lg leading-relaxed">
            Manage your courses, download learning materials, submit assignments, and get 24/7 AI-guided answers straight from your course content.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {isAuthenticated ? (
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-blue-950 bg-white hover:bg-blue-50 shadow-md transition"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-blue-950 bg-white hover:bg-blue-50 shadow-md transition"
                >
                  Join as Student or Teacher
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-blue-700/50 hover:bg-blue-700 border border-blue-400/30 backdrop-blur-sm transition"
                >
                  <BookOpen className="w-4 h-4" />
                  Browse Catalog
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      </section>

      {/* Feature Highlights */}
      <section className="grid sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Structured Learning</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Organized weekly modules, downloadable lecture notes, assignment deadlines, and real-time progress tracking.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-purple-300 transition">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">AI Course Tutor</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Instant help when you are stuck. Ask questions directly about course topics and assignments at any time.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-green-300 transition">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Role-Based Access</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Strict security boundaries ensuring separate workflows for Students, Instructors, and System Administrators.
          </p>
        </div>
      </section>
    </div>
  );
};
