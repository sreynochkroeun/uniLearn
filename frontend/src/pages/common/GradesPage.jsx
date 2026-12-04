import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Award,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Users,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseService } from '../../api/courseService';

const getGradeInfo = (percentage) => {
  const score10 = Math.round((percentage / 10) * 10) / 10;
  let letter = 'F';
  if (score10 >= 9.5) letter = 'A+';
  else if (score10 >= 8.5) letter = 'A';
  else if (score10 >= 8.0) letter = 'B+';
  else if (score10 >= 7.0) letter = 'B';
  else if (score10 >= 6.5) letter = 'C+';
  else if (score10 >= 5.5) letter = 'C';
  else if (score10 >= 5.0) letter = 'D+';
  else if (score10 >= 4.0) letter = 'D';
  return { score10: score10.toFixed(1), letter };
};

const avgPercentage = (results = []) => {
  if (!results || results.length === 0) return null;
  const sum = results.reduce((acc, r) => acc + (r.percentage || 0), 0);
  return Math.round((sum / results.length) * 10) / 10;
};

export const GradesPage = () => {
  const { user } = useAuth();
  const isTeacherOrAdmin = user?.role === 'ROLE_TEACHER' || user?.role === 'ROLE_ADMIN';

  // Student state
  const [enrollments, setEnrollments] = useState([]);

  // Teacher state
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [loadingRoster, setLoadingRoster] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      try {
        if (isTeacherOrAdmin) {
          const res = await courseService.getTeacherCourses();
          const list = res.data || [];
          setCourses(list);
          if (list.length > 0) {
            setSelectedCourseId(list[0].id);
          }
        } else {
          const res = await courseService.getMyEnrollments();
          setEnrollments(res.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, [isTeacherOrAdmin]);

  useEffect(() => {
    if (!isTeacherOrAdmin || !selectedCourseId) return;
    const loadRoster = async () => {
      setLoadingRoster(true);
      try {
        const res = await courseService.getCourseStudents(selectedCourseId);
        setStudents(res.data || []);
      } catch (err) {
        console.error(err);
        setStudents([]);
      } finally {
        setLoadingRoster(false);
      }
    };
    loadRoster();
  }, [isTeacherOrAdmin, selectedCourseId]);

  const studentStats = useMemo(() => {
    const allExamResults = enrollments.flatMap((e) => e.examResults || []);
    const totalExams = allExamResults.length;
    const passedExams = allExamResults.filter((r) => (r.percentage || 0) >= 50).length;
    const overallAvg = avgPercentage(allExamResults);
    return { totalExams, passedExams, overallAvg };
  }, [enrollments]);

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

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-12 text-center">
        <div className="w-7 h-7 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  // TEACHER / ADMIN GRADEBOOK VIEW
  if (isTeacherOrAdmin) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
              <BarChart3 className="w-6 h-6 text-blue-700" />
              Exam Results & Grades
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Consolidated student scores for Midterm and Final Exams.
            </p>
          </div>

          {courses.length > 0 && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-600 uppercase whitespace-nowrap">
                Course:
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 min-w-[240px]"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {courses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No Courses Found</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-700" />
                Student Gradebook ({filteredStudents.length})
              </h2>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student name or MSSV..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            {loadingRoster ? (
              <div className="py-12 text-center">
                <div className="w-6 h-6 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                No enrolled students found for this course.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">MSSV</th>
                      <th className="py-3 px-4">Progress</th>
                      <th className="py-3 px-4">Exam Results</th>
                      <th className="py-3 px-4">Exam Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredStudents.map((student) => {
                      const examAvg = avgPercentage(student.examResults);
                      const grade = examAvg !== null ? getGradeInfo(examAvg) : null;

                      return (
                        <tr key={student.studentId} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4 font-bold text-slate-900">{student.name}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-600">
                            {student.institutionalId || '—'}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {Math.round(student.progressPercent || 0)}%
                          </td>
                          <td className="py-3.5 px-4">
                            {student.examResults && student.examResults.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {student.examResults.map((er) => (
                                  <span
                                    key={er.quizId}
                                    className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 font-semibold text-[11px]"
                                  >
                                    {er.quizTitle}: {er.score}/{er.totalPoints} ({er.percentage}%)
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-slate-400">Not taken</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {grade ? (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold ${
                                  examAvg >= 50
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {grade.score10}/10 ({grade.letter})
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // STUDENT RESULTS & GRADES VIEW
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-blue-700" />
          Exam Results & Grades
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Official results for your Midterm and Final Exams across enrolled courses.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Enrolled Courses</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{enrollments.length}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Exams Completed</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{studentStats.totalExams}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Exams Passed</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{studentStats.passedExams}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Exam Average</div>
          <div className="text-2xl font-bold text-blue-700 mt-1">
            {studentStats.overallAvg !== null
              ? `${getGradeInfo(studentStats.overallAvg).score10}/10 (${getGradeInfo(studentStats.overallAvg).letter})`
              : '—'}
          </div>
        </div>
      </div>

      {enrollments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">No Enrolled Courses Yet</h3>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-lg"
          >
            Browse Courses <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((enr) => {
            const examAvg = avgPercentage(enr.examResults || []);
            const courseGrade = examAvg !== null ? getGradeInfo(examAvg) : null;

            return (
              <div
                key={enr.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                        {enr.courseCode}
                      </span>
                      <span className="text-xs text-slate-500">
                        Course Progress: <strong>{Math.round(enr.progressPercent || 0)}%</strong>
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-1">{enr.courseTitle}</h2>
                  </div>

                  <div className="flex items-center gap-3">
                    {courseGrade && (
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                        Exam Avg: {courseGrade.score10}/10 ({courseGrade.letter})
                      </span>
                    )}
                    <Link
                      to={`/courses/${enr.courseId}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                    >
                      Open Course <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Exam Results Only */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5" /> Exam Results
                  </div>
                  {enr.examResults && enr.examResults.length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {enr.examResults.map((er) => {
                        const g = getGradeInfo(er.percentage || 0);
                        return (
                          <div
                            key={er.quizId}
                            className="p-3 rounded-xl border border-amber-200 bg-amber-50/40 flex items-center justify-between"
                          >
                            <div>
                              <div className="text-xs font-bold text-slate-900">{er.quizTitle}</div>
                              <div className="text-[11px] text-slate-500">
                                {er.score}/{er.totalPoints} pts ({er.percentage}%)
                              </div>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                er.percentage >= 50
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {g.score10}/10 ({g.letter})
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No exams completed yet.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
