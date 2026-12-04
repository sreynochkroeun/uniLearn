import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, BookOpen, Users, FileCheck2, Settings, ArrowRight, Eye, Trash2, Edit3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { courseService } from '../../api/courseService';

export const TeacherDashboardPage = ({ view = 'dashboard' }) => {
  const isCoursesView = view === 'courses';
  const { user } = useAuth();
  const { t } = useLanguage();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCourse, setEditingCourse] = useState(null);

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

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    try {
      await courseService.updateCourse(editingCourse.id, {
        code: editingCourse.code,
        title: editingCourse.title,
        description: editingCourse.description,
        credits: Number(editingCourse.credits),
        semester: editingCourse.semester,
        totalWeeks: editingCourse.totalWeeks ? Number(editingCourse.totalWeeks) : 0,
        status: editingCourse.status,
      });
      setEditingCourse(null);
      fetchCourses();
    } catch (err) {
      alert(err?.message || 'Failed to update course.');
    }
  };

  const totalStudents = courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0);
  const publishedCourses = courses.filter((c) => c.status === 'PUBLISHED').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      {isCoursesView ? (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Courses</h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage your assigned courses, syllabus modules, and publication status.
            </p>
          </div>

          <Link
            to="/teacher/courses/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
          >
            <PlusCircle className="w-4 h-4" />
            {t.sidebarCreateCourse}
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                {t.roleInstructor}
              </span>
              {user?.institutionalId && (
                <span className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200">
                  Mã GV: {user.institutionalId}
                </span>
              )}
              <span className="text-xs text-slate-500">• {t.termLabel}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {t.welcomeUser}: {user?.name}
              {user?.institutionalId && (
                <span className="ml-2 font-mono text-base font-semibold text-slate-500">
                  ({user.institutionalId})
                </span>
              )}
            </h1>
          </div>

          <Link
            to="/teacher/courses/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
          >
            <PlusCircle className="w-4 h-4" />
            {t.sidebarCreateCourse}
          </Link>
        </div>
      )}

      {/* Overview Statistics Cards (Dashboard only) */}
      {!isCoursesView && (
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
      )}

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
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="flex items-center gap-1 text-slate-600 font-medium">
                      <Users className="w-3.5 h-3.5 text-blue-600" />
                      {course.teacherNames?.length > 1
                        ? `Instructors: ${course.teacherNames
                            .map((name, i) => `${name}${course.teacherInstitutionalIds?.[i] ? ` [${course.teacherInstitutionalIds[i]}]` : ''}`)
                            .join(', ')}`
                        : `Instructor: ${course.teacherNames?.[0] || course.teacherName || 'Faculty'}${
                            course.teacherInstitutionalIds?.[0] ? ` [${course.teacherInstitutionalIds[0]}]` : ''
                          }`}
                    </span>
                    <span>•</span>
                    <span>{course.modules?.length || 0} {t.catalogModules}</span>
                    <span>•</span>
                    <span>{course.enrolledCount || 0} {t.teacherEnrolledStudents}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/teacher/students?courseId=${course.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
                    title="View Enrolled Students"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Students ({course.enrolledCount || 0})
                  </Link>
                  <Link
                    to={`/courses/${course.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition"
                  >
                    {t.teacherManageSyllabus} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() =>
                      setEditingCourse({
                        id: course.id,
                        code: course.code,
                        title: course.title,
                        description: course.description || '',
                        credits: course.credits || 3,
                        semester: course.semester || '20261',
                        totalWeeks: course.totalWeeks > 0 ? course.totalWeeks : '',
                        status: course.status,
                      })
                    }
                    className="p-2 text-slate-400 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                    title="Edit Course Info"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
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
      {/* Edit Course Modal */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-blue-700" /> Edit Course: {editingCourse.code}
            </h3>
            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingCourse.title}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Credits
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={editingCourse.credits}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, credits: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Semester
                  </label>
                  <input
                    type="text"
                    value={editingCourse.semester}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, semester: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Total Weeks
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="52"
                    placeholder="e.g. 10"
                    value={editingCourse.totalWeeks}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, totalWeeks: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Status
                </label>
                <select
                  value={editingCourse.status}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, status: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                >
                  <option value="DRAFT">DRAFT (Hidden from Students)</option>
                  <option value="PUBLISHED">PUBLISHED (Available in Catalog)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows="4"
                  value={editingCourse.description}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-blue-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
