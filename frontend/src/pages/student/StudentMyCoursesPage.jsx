import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  ArrowRight,
  Search,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { courseService } from '../../api/courseService';

export const StudentMyCoursesPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'IN_PROGRESS' | 'COMPLETED'

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const res = await courseService.getMyEnrollments();
      setEnrollments(res.data || []);
    } catch (err) {
      console.error('Failed to load student enrollments:', err);
      setEnrollments([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredEnrollments = enrollments.filter((enr) => {
    const matchesSearch =
      (enr.courseCode || '').toLowerCase().includes(search.toLowerCase()) ||
      (enr.courseTitle || '').toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === 'IN_PROGRESS') {
      return (enr.progressPercent || 0) < 100;
    }
    if (filter === 'COMPLETED') {
      return (enr.progressPercent || 0) >= 100;
    }
    return true;
  });

  const totalCredits = enrollments.length * 3;
  const completedCourses = enrollments.filter((e) => (e.progressPercent || 0) >= 100).length;
  const inProgressCourses = enrollments.length - completedCourses;
  const avgProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, e) => sum + (e.progressPercent || 0), 0) / enrollments.length
        )
      : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Academic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
              {t.roleStudent}
            </span>
            {user?.institutionalId && (
              <span className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200">
                MSSV: {user.institutionalId}
              </span>
            )}
            <span className="text-xs text-slate-500">• {t.termLabel}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">My Enrolled Courses</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View your active classes, lesson progress, and continue studying your curriculum.
          </p>
        </div>

        <Link
          to="/courses"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
        >
          <BookOpen className="w-4 h-4 text-blue-700" />
          Explore University Catalog
        </Link>
      </div>

      {/* Progress & Overview Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Enrolled
            </span>
            <GraduationCap className="w-4 h-4 text-blue-700" />
          </div>
          <div className="text-2xl font-black text-slate-900">{enrollments.length}</div>
          <div className="text-[11px] text-slate-500">Active Courses</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Credits
            </span>
            <Award className="w-4 h-4 text-blue-700" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalCredits}</div>
          <div className="text-[11px] text-slate-500">Registered Credits</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Avg Progress
            </span>
            <BarChart3 className="w-4 h-4 text-blue-700" />
          </div>
          <div className="text-2xl font-black text-blue-700">{avgProgress}%</div>
          <div className="text-[11px] text-slate-500">Curriculum Completion</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Completed
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">{completedCourses}</div>
          <div className="text-[11px] text-slate-500">{inProgressCourses} in progress</div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search enrolled courses..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
          />
        </div>

        <div className="flex items-center gap-1 w-full sm:w-auto">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              filter === 'ALL'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            All ({enrollments.length})
          </button>
          <button
            onClick={() => setFilter('IN_PROGRESS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              filter === 'IN_PROGRESS'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            In Progress ({inProgressCourses})
          </button>
          <button
            onClick={() => setFilter('COMPLETED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              filter === 'COMPLETED'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            Completed ({completedCourses})
          </button>
        </div>
      </div>

      {/* Enrolled Courses Grid */}
      {loading ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 mt-3">Loading your enrolled courses...</p>
        </div>
      ) : filteredEnrollments.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEnrollments.map((enr) => {
            const isFinished = (enr.progressPercent || 0) >= 100;

            return (
              <div
                key={enr.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-100 text-blue-800">
                      {enr.courseCode}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        isFinished
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {enr.progressPercent}%
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-700 transition line-clamp-2">
                    {enr.courseTitle}
                  </h3>

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Course Progress</span>
                      <span className="font-bold">{enr.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isFinished ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${enr.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>{enr.quizResults?.length || 0} Quizzes Passed</span>
                  </div>

                  <Link
                    to={`/courses/${enr.courseId}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition"
                  >
                    {isFinished ? 'Review' : 'Continue Study'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 shadow-2xs">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div className="max-w-sm mx-auto space-y-1">
            <h3 className="font-bold text-base text-slate-900">
              {search ? 'No matching enrolled courses' : 'No Enrolled Courses Found'}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {search
                ? `No enrolled courses matched your search query "${search}". Try clearing the search.`
                : 'You are not enrolled in any courses for this semester yet. Browse the university course catalog to register for classes.'}
            </p>
          </div>
          <div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-2xs transition"
            >
              <BookOpen className="w-4 h-4" />
              Explore University Course Catalog
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
