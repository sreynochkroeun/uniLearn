import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, BookOpen, Users, FileCheck2, Settings, ArrowRight, Eye, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { courseService } from '../../api/courseService';

export const TeacherDashboardPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await courseService.getTeacherCourses();
      setCourses(res.data || []);
    } catch (err) {
      console.error(err);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (courseId) => {
    try {
      await courseService.togglePublish(courseId);
      fetchCourses();
    } catch (err) {
      alert(err?.message || 'Failed to toggle status.');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course and its syllabus?')) {
      return;
    }
    try {
      await courseService.deleteCourse(courseId);
      fetchCourses();
    } catch (err) {
      alert(err?.message || 'Failed to delete course.');
    }
  };

  const totalStudents = courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0);
  const publishedCourses = courses.filter((c) => c.status === 'PUBLISHED').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Instructor Academic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
              {t.roleInstructor}
            </span>
            <span className="text-xs text-slate-500">• {t.termLabel}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{t.welcomeUser}: {user?.name}</h1>
        </div>

        <Link
          to="/teacher/courses/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
        >
          <PlusCircle className="w-4 h-4" />
          {t.sidebarCreateCourse}
        </Link>
      </div>

      {/* Overview Statistics Cards */}
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{courses.length}</div>
              <div className="text-xs text-slate-500 font-medium">{t.teacherCoursesCreated}</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-50 text-green-700 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{totalStudents}</div>
              <div className="text-xs text-slate-500 font-medium">{t.teacherEnrolledStudents}</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 text-purple-700 rounded-xl">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{publishedCourses}</div>
              <div className="text-xs text-slate-500 font-medium">{t.teacherActiveSyllabi}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Courses List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-700" />
            {t.teacherAssignedTitle}
          </h2>
          <span className="text-xs text-slate-500 font-medium">{courses.length} {t.sidebarCurriculumCourses}</span>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <div className="w-6 h-6 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : courses.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {courses.map((course) => (
              <div
                key={course.id}
                className="p-5 hover:bg-slate-50/70 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                      {course.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {course.credits} {t.catalogCredits} • {t.catalogSemester} {course.semester}
                    </span>
                    <button
                      onClick={() => handleTogglePublish(course.id)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                        course.status === 'PUBLISHED'
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                      }`}
                    >
                      {course.status}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{course.title}</h3>
                  <div className="text-xs text-slate-500 flex items-center gap-4">
                    <span>{course.modules?.length || 0} {t.catalogModules}</span>
                    <span>•</span>
                    <span>{course.enrolledCount || 0} {t.teacherEnrolledStudents}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/courses/${course.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition"
                  >
                    {t.teacherManageSyllabus} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => handleDeleteCourse(course.id)}
                    className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                    title="Delete Course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center py-12 space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">{t.teacherNoCourses}</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {t.teacherNoCoursesDesc}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
