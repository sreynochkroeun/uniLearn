import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Search,
  Mail,
  CheckCircle2,
  Award,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { courseService } from '../../api/courseService';

export const TeacherStudentsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(searchParams.get('courseId') || '');
  const [students, setStudents] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      setLoadingCourses(true);
      try {
        const res = await courseService.getTeacherCourses();
        const list = res.data || [];
        setCourses(list);

        if (list.length > 0) {
          const requestedId = searchParams.get('courseId');
          const match = list.find((c) => c.id === requestedId);
          setSelectedCourseId(match ? match.id : list[0].id);
        }
      } catch (err) {
        setError(err?.message || 'Failed to load your courses.');
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    if (!selectedCourseId) {
      setStudents([]);
      return;
    }

    const fetchStudents = async () => {
      setLoadingStudents(true);
      setError('');
      try {
        const res = await courseService.getCourseStudents(selectedCourseId);
        setStudents(res.data || []);
      } catch (err) {
        setError(err?.message || 'Failed to load enrolled students.');
        setStudents([]);
      } finally {
        setLoadingStudents(false);
      }
    };

    fetchStudents();
  }, [selectedCourseId]);

  const handleCourseChange = (courseId) => {
    setSelectedCourseId(courseId);
    setSearchParams(courseId ? { courseId } : {});
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.institutionalId?.toLowerCase().includes(q)
    );
  }, [students, searchQuery]);

  const avgProgress = useMemo(() => {
    if (students.length === 0) return 0;
    const sum = students.reduce((acc, s) => acc + (s.progressPercent || 0), 0);
    return Math.round(sum / students.length);
  }, [students]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-blue-700" />
            Enrolled Students
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            View the roster of students enrolled in each of your courses and monitor their progress.
          </p>
        </div>

        {courses.length > 0 && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600 uppercase whitespace-nowrap">
              Course:
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 min-w-[240px]"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} — {course.title} ({course.enrolledCount || 0})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {loadingCourses ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-7 h-7 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No Courses Assigned Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Create or get assigned to a course first to view enrolled students.
          </p>
          <Link
            to="/teacher/courses/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg transition"
          >
            Create Course <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <>
          {/* Summary Stats for Selected Course */}
          {selectedCourse && (
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex items-center gap-3">
                <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{students.length}</div>
                  <div className="text-xs text-slate-500 font-medium">Enrolled Students</div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex items-center gap-3">
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{avgProgress}%</div>
                  <div className="text-xs text-slate-500 font-medium">Average Completion</div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-50 text-purple-700 rounded-xl">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{selectedCourse.code}</div>
                    <div className="text-xs text-slate-500 font-medium">
                      {selectedCourse.status} • Semester {selectedCourse.semester}
                    </div>
                  </div>
                </div>
                <Link
                  to={`/courses/${selectedCourse.id}`}
                  className="text-xs font-bold text-blue-700 hover:underline whitespace-nowrap"
                >
                  Open Course
                </Link>
              </div>
            </div>
          )}

          {/* Students Table */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900">
                Student Roster ({filteredStudents.length})
              </h2>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, MSSV, or email..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            {loadingStudents ? (
              <div className="py-12 text-center">
                <div className="w-6 h-6 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Users className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">
                  {students.length === 0 ? 'No Students Enrolled Yet' : 'No Matching Students'}
                </p>
                <p className="text-xs text-slate-500">
                  {students.length === 0
                    ? 'Students who enroll in this course will appear here.'
                    : 'Try adjusting your search query.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Student ID (MSSV)</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Progress</th>
                      <th className="py-3 px-4">Quizzes</th>
                      <th className="py-3 px-4">Enrolled Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredStudents.map((student) => {
                      const pct = Math.round(student.progressPercent || 0);
                      return (
                        <tr key={student.studentId} className="hover:bg-slate-50/70 transition">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full overflow-hidden bg-blue-100 text-blue-800 font-bold flex items-center justify-center shrink-0 border border-blue-200">
                                {student.avatarUrl ? (
                                  <img
                                    src={`http://localhost:8080${student.avatarUrl}`}
                                    alt={student.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="uppercase">
                                    {student.name?.charAt(0) || 'S'}
                                  </span>
                                )}
                              </div>
                              <span className="font-bold text-slate-900">{student.name}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {student.institutionalId || '—'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {student.email}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 min-w-[160px]">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-600 rounded-full transition-all"
                                  style={{ width: `${Math.min(pct, 100)}%` }}
                                />
                              </div>
                              <span className="font-bold text-slate-700 w-9 text-right">
                                {pct}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                              <Award className="w-3.5 h-3.5 text-purple-600" />
                              {student.quizzesCompleted || 0}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {student.enrolledAt
                                ? new Date(student.enrolledAt).toLocaleDateString()
                                : '—'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
