import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Award,
  ArrowRight,
  Calendar,
  Clock,
  GraduationCap,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const StudentDashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Student Academic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
              Student ID: #{user?.id ? user.id.substring(0, 6).toUpperCase() : 'STU-2026'}
            </span>
            <span className="text-xs text-slate-500">• Term 2025-2026</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Student Portal: {user?.name}</h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Registered Email: {user?.email} • Status: <span className="text-emerald-600 font-semibold">Active Enrollment</span>
          </p>
        </div>

        <Link
          to="/courses"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
        >
          <BookOpen className="w-4 h-4" />
          Enroll in Courses
        </Link>
      </div>

      {/* Main Student Workspace Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Registered Courses */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-700" />
              My Enrolled Courses
            </h2>
            <Link to="/courses" className="text-xs font-semibold text-blue-700 hover:underline">
              View All Courses →
            </Link>
          </div>

          {/* Empty State */}
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center py-12 space-y-3 shadow-2xs">
            <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">No courses currently enrolled</h3>
            <p className="text-slate-500 text-xs max-w-sm mx-auto leading-relaxed">
              You are not registered in any coursework for this semester yet. Browse the curriculum directory to register for courses.
            </p>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg transition"
            >
              Browse Course Catalog <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Column: Academic Widgets */}
        <div className="space-y-5">
          {/* Upcoming Assignment Deadlines */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-600" />
              Upcoming Deadlines
            </h3>
            <div className="p-4 bg-slate-50 rounded-lg text-center text-xs text-slate-500">
              No pending assignments due this week.
            </div>
          </div>

          {/* AI Academic Tutor Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-700 text-white rounded-md">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-900">AI Course Tutor</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Stuck on an assignment or lecture concept? Consult the AI Tutor trained on your course materials.
            </p>
            <Link
              to="/ai-assistant"
              className="block text-center py-2 px-3 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold transition shadow-2xs"
            >
              Open AI Learning Assistant
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
