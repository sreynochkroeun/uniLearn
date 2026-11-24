import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, BookOpen, Clock, User, ArrowRight, CheckCircle2, Award, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { courseService } from '../../api/courseService';

export const CourseCatalogPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, [search]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'ROLE_STUDENT') {
      courseService
        .getMyEnrollments()
        .then((res) => setEnrollments(res.data || []))
        .catch(() => setEnrollments([]));
    }
  }, [isAuthenticated, user]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await courseService.getPublishedCourses(search);
      setCourses(res.data || []);
    } catch (err) {
      console.error(err);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (e, courseId) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setEnrollingId(courseId);
    try {
      const res = await courseService.enrollInCourse(courseId);
      setEnrollments((prev) => [...prev, res.data]);
    } catch (err) {
      alert(err?.message || 'Enrollment failed.');
    } finally {
      setEnrollingId(null);
    }
  };

  const isEnrolled = (courseId) => {
    return enrollments.some((e) => e.courseId === courseId);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.catalogTitle}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            {t.catalogDesc}
          </p>
        </div>

        {user?.role === 'ROLE_TEACHER' && (
          <Link
            to="/teacher/courses/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start md:self-center"
          >
            + {t.sidebarCreateCourse}
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.catalogSearchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-blue-700 transition shadow-2xs"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : courses.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            const enrolled = isEnrolled(course.id);
            const isEnrolling = enrollingId === course.id;

            return (
              <div
                key={course.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs hover:shadow-md transition flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  {/* Badges */}
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 text-blue-800">
                      {course.code}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {course.credits} {t.catalogCredits} • {t.catalogSemester} {course.semester}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition line-clamp-1">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-3 leading-relaxed">
                      {course.description || 'No course description available.'}
                    </p>
                  </div>

                  {/* Teacher & Modules summary */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 font-medium">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span
                        className="truncate max-w-[170px]"
                        title={course.teacherNames?.join(', ') || course.teacherName}
                      >
                        {course.teacherNames && course.teacherNames.length > 0
                          ? course.teacherNames
                              .map((name, i) => `${name}${course.teacherInstitutionalIds?.[i] ? ` [${course.teacherInstitutionalIds[i]}]` : ''}`)
                              .join(', ')
                          : `${course.teacherName || 'Faculty Member'}${
                              course.teacherInstitutionalIds?.[0] ? ` [${course.teacherInstitutionalIds[0]}]` : ''
                            }`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      {course.modules?.length || 0} {t.catalogModules}
                    </div>
                  </div>
                </div>

                {/* Card Action */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    to={`/courses/${course.id}`}
                    className="text-xs font-bold text-blue-700 hover:text-blue-900"
                  >
                    {t.catalogViewSyllabus}
                  </Link>

                  {user?.role === 'ROLE_STUDENT' && (
                    <div>
                      {enrolled ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {t.catalogEnrolled}
                        </span>
                      ) : (
                        <button
                          onClick={(e) => handleEnroll(e, course.id)}
                          disabled={isEnrolling}
                          className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition disabled:opacity-50"
                        >
                          {isEnrolling ? '...' : t.catalogEnrollNow}
                        </button>
                      )}
                    </div>
                  )}

                  {!isAuthenticated && (
                    <Link
                      to="/login"
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
                    >
                      {t.catalogSignInToEnroll}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-semibold text-slate-700 text-sm">{t.catalogEmptyTitle}</h3>
          <p className="text-slate-500 text-xs max-w-sm mx-auto">
            {t.catalogEmptyDesc}
          </p>
        </div>
      )}
    </div>
  );
};
