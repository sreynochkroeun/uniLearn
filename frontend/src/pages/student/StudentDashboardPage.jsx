import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Award,
  ArrowRight,
  GraduationCap,
  Clock,
  PlayCircle,
  FileCheck2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { courseService } from '../../api/courseService';

export const StudentDashboardPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    courseService
      .getMyEnrollments()
      .then((res) => setEnrollments(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Student Academic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
              {t.roleStudent}
            </span>
            <span className="text-xs text-slate-500">• {t.termLabel}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{t.welcomeUser}: {user?.name}</h1>
        </div>

        <Link
          to="/courses"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
        >
          <BookOpen className="w-4 h-4" />
          {t.catalogTitle}
        </Link>
      </div>

      {/* Main Student Workspace Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Registered Courses */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-700" />
              {t.studentMyCourses} ({enrollments.length})
            </h2>
            <Link to="/courses" className="text-xs font-semibold text-blue-700 hover:underline">
              {t.studentViewAll}
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center bg-white rounded-xl border border-slate-200">
              <div className="w-6 h-6 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : enrollments.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {enrollments.map((enr) => (
                <div
                  key={enr.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                        {enr.courseCode}
                      </span>
                      <span className="text-[11px] font-bold text-blue-700">
                        {enr.progressPercent}%
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 line-clamp-2">
                      {enr.courseTitle}
                    </h3>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-500"
                        style={{ width: `${enr.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {enr.quizResults?.length || 0} {t.studentQuizzesCompleted}
                    </span>

                    <Link
                      to={`/courses/${enr.courseId}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900"
                    >
                      {t.studentContinueBtn} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center py-12 space-y-3 shadow-2xs">
              <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">{t.studentNoCourses}</h3>
              <p className="text-slate-500 text-xs max-w-sm mx-auto leading-relaxed">
                {t.studentNoCoursesDesc}
              </p>
              <Link
                to="/courses"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg transition"
              >
                {t.studentBrowseBtn} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Right Column: AI Tutor & Academic Stats */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-6 rounded-2xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 rounded-full bg-blue-600/30 blur-xl" />
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span className="font-bold text-xs uppercase tracking-wider text-blue-200">
                AI Academic Tutor
              </span>
            </div>
            <h3 className="text-lg font-bold leading-tight mb-2">Have questions on your syllabus?</h3>
            <p className="text-blue-100/80 text-xs leading-relaxed mb-4">
              Your AI course assistant will help explain complex slides, summarize weekly modules, and practice quizzes.
            </p>
            <div className="text-[11px] font-semibold text-blue-200 bg-white/10 px-3 py-1.5 rounded-lg inline-block">
              Stage 5: RAG Gemini Assistant Coming Next
            </div>
          </div>

          {/* Quick Academic Summary */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-700" />
              Academic Checkpoints
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Enrolled Courses:</span>
                <span className="font-bold text-slate-800">{enrollments.length}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Total Credits:</span>
                <span className="font-bold text-slate-800">{enrollments.length * 3}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Academic Status:</span>
                <span className="font-bold text-emerald-700">Good Standing</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
