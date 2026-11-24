import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Award,
  ArrowRight,
  GraduationCap,
  Clock,
  PlayCircle,
  FileCheck2,
  Sparkles,
  Compass,
  CheckCircle2,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { courseService } from '../../api/courseService';

export const StudentDashboardPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [enrollments, setEnrollments] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [enrollRes, catalogRes] = await Promise.all([
        courseService.getMyEnrollments(),
        courseService.getPublishedCourses(),
      ]);
      setEnrollments(enrollRes.data || []);
      setAllCourses(catalogRes.data || []);
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const enrolledCourseIds = new Set(enrollments.map((e) => e.courseId));
  const coursesToExplore = allCourses.filter((c) => !enrolledCourseIds.has(c.id));

  const handleQuickEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      await courseService.enrollInCourse(courseId);
      // Refresh enrollments and list
      const [enrollRes, catalogRes] = await Promise.all([
        courseService.getMyEnrollments(),
        courseService.getPublishedCourses(),
      ]);
      setEnrollments(enrollRes.data || []);
      setAllCourses(catalogRes.data || []);
    } catch (err) {
      alert(err?.message || 'Enrollment failed.');
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Student Academic Header */}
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
        {/* Left Column: Continue Learning (Enrolled Courses) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-700" />
              Continue Learning ({enrollments.length})
            </h2>
            <Link
              to="/student/my-courses"
              className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1"
            >
              View My Courses <ArrowRight className="w-3.5 h-3.5" />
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
              <h3 className="font-bold text-slate-800 text-sm">No Active Enrolled Courses</h3>
              <p className="text-slate-500 text-xs max-w-sm mx-auto leading-relaxed">
                You have not registered for any classes yet. Choose from the available courses below to get started.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Academic Summary & Checkpoints */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-700" />
              {t.studentCheckpoints}
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Enrolled Courses:</span>
                <span className="font-bold text-slate-800">{enrollments.length}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t.catalogCredits}:</span>
                <span className="font-bold text-slate-800">{enrollments.length * 3}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">{t.adminColStatus}:</span>
                <span className="font-bold text-emerald-700">{t.studentGoodStanding}</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/student/my-courses"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
              >
                Go to My Courses Page <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Explore Courses Section (For discovering and enrolling in other courses) */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-700" />
              Explore University Courses
            </h2>
            <p className="text-xs text-slate-500">
              Discover and enroll in new elective and core courses available this semester.
            </p>
          </div>

          <Link
            to="/courses"
            className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1 self-start sm:self-center"
          >
            Browse Full Catalog ({allCourses.length}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {coursesToExplore.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {coursesToExplore.map((course) => {
              const isEnrolling = enrollingId === course.id;

              return (
                <div
                  key={course.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-100 text-blue-800">
                        {course.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {course.credits} Credits • {course.semester}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 line-clamp-1">
                      {course.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {course.description || 'No course overview description provided.'}
                    </p>

                    <div className="pt-2 text-xs text-slate-600 flex items-center gap-1.5 font-medium">
                      <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">
                        {course.teacherNames?.length > 0
                          ? course.teacherNames
                              .map(
                                (name, i) =>
                                  `${name}${
                                    course.teacherInstitutionalIds?.[i]
                                      ? ` [${course.teacherInstitutionalIds[i]}]`
                                      : ''
                                  }`
                              )
                              .join(', ')
                          : `${course.teacherName || 'Faculty'}${
                              course.teacherInstitutionalIds?.[0]
                                ? ` [${course.teacherInstitutionalIds[0]}]`
                                : ''
                            }`}
                      </span>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                    <Link
                      to={`/courses/${course.id}`}
                      className="text-xs font-bold text-slate-700 hover:text-blue-700"
                    >
                      View Syllabus
                    </Link>

                    <button
                      onClick={() => handleQuickEnroll(course.id)}
                      disabled={isEnrolling}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition disabled:opacity-50"
                    >
                      {isEnrolling ? 'Enrolling...' : 'Enroll Now'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <h4 className="text-sm font-bold text-emerald-900">
              You are enrolled in all available courses!
            </h4>
            <p className="text-xs text-emerald-700 max-w-md mx-auto">
              There are no additional unenrolled courses in the catalog for this semester. You can review your enrolled classes on the My Courses page.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
