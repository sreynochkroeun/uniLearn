import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, Award, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const StudentDashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Welcome, {user?.name}!</h1>
          <p className="text-slate-500 text-sm">Here is an overview of your enrolled courses and upcoming tasks.</p>
        </div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-xs transition"
        >
          <BookOpen className="w-4 h-4" />
          Browse Courses
        </Link>
      </div>

      {/* Coursera-like "In Progress" section */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            My Active Courses
          </h2>

          <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-300 text-center py-12 space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-slate-700">No courses enrolled yet</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">
              Explore our catalog of university courses and start learning today.
            </p>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-blue-600 font-semibold text-sm hover:underline"
            >
              Browse courses now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Sidebar widget: AI Tutor quick teaser */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            AI Learning Tutor
          </h2>
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl p-5 space-y-3">
            <p className="text-xs text-purple-900 leading-relaxed font-medium">
              Got a question about lecture notes, coding exercises, or assignments? Your AI tutor is ready to help 24/7.
            </p>
            <Link
              to="/ai-assistant"
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Chat with AI Tutor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
