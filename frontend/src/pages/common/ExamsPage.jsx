import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, Lock, Unlock, PlayCircle, BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseService } from '../../api/courseService';
import { QuizModal } from '../../components/quiz/QuizModal';

export const ExamsPage = () => {
  const { user } = useAuth();
  const isTeacherOrAdmin = user?.role === 'ROLE_TEACHER' || user?.role === 'ROLE_ADMIN';

  const [courseExams, setCourseExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeExam, setActiveExam] = useState(null);

  const fetchExams = async () => {
    setLoading(true);
    try {
      if (isTeacherOrAdmin) {
        const res = await courseService.getTeacherCourses();
        const courses = res.data || [];
        setCourseExams(
          courses.map((course) => ({
            course,
            enrollment: null,
          }))
        );
      } else {
        const enrollRes = await courseService.getMyEnrollments();
        const enrollments = enrollRes.data || [];
        const details = await Promise.all(
          enrollments.map(async (enr) => {
            try {
              const cRes = await courseService.getCourseById(enr.courseId);
              return { course: cRes.data, enrollment: enr };
            } catch {
              return null;
            }
          })
        );
        setCourseExams(details.filter(Boolean));
      }
    } catch (err) {
      console.error(err);
      setCourseExams([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [isTeacherOrAdmin]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Award className="w-6 h-6 text-amber-600" />
            {isTeacherOrAdmin ? 'Exam & Assessment Manager' : 'Midterm & Final Exams'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isTeacherOrAdmin
              ? 'Manage midterm and final exams inside your courses. Midterm exams require 60% course completion by default.'
              : 'Midterm exams unlock automatically once you complete at least 60% of the course.'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-7 h-7 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : courseExams.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">No Courses Found</h3>
          <p className="text-xs text-slate-500">
            {isTeacherOrAdmin
              ? 'Create a course first to add midterm or final exams.'
              : 'Enroll in a course to see its upcoming exams.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {courseExams.map(({ course, enrollment }) => {
            const exams = course.exams || [];
            const progress = Math.round(enrollment?.progressPercent || 0);

            return (
              <div
                key={course.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                        {course.code}
                      </span>
                      {!isTeacherOrAdmin && (
                        <span className="text-xs font-semibold text-slate-500">
                          Course Progress: <strong className="text-slate-800">{progress}%</strong>
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-1">{course.title}</h2>
                  </div>

                  <Link
                    to={`/courses/${course.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition self-start sm:self-center"
                  >
                    {isTeacherOrAdmin ? 'Manage Course & Exams' : 'Open Course'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {exams.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    {isTeacherOrAdmin
                      ? 'No exams added to this course yet. Open the course to create a Midterm or Final Exam.'
                      : 'No exams scheduled for this course yet.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {exams.map((exam) => {
                      const requiredPct = exam.requiredProgressPercent ?? 60;
                      const unlocked = isTeacherOrAdmin || (enrollment?.progressPercent || 0) >= requiredPct;
                      const examRes = enrollment?.examResults?.find((r) => r.quizId === exam.id);

                      return (
                        <div
                          key={exam.id}
                          className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800">
                                {exam.type || 'MIDTERM'}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-500">
                                {(exam.questions || []).filter((q) => q.type === 'QCM').length} QCM +{' '}
                                {(exam.questions || []).filter((q) => q.type === 'FILL_BLANK').length} Fill-in-Blank •{' '}
                                {exam.durationMinutes || 45} mins • Requires {Math.round(requiredPct)}% course completion
                              </span>
                            </div>
                            <div className="text-sm font-bold text-slate-900">{exam.title}</div>
                            {exam.description && (
                              <p className="text-xs text-slate-500">{exam.description}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {examRes && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {examRes.score}/{examRes.totalPoints} ({examRes.percentage}%)
                              </span>
                            )}

                            {!isTeacherOrAdmin ? (
                              unlocked ? (
                                <button
                                  onClick={() => setActiveExam({ courseId: course.id, exam, result: examRes })}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs transition"
                                >
                                  <PlayCircle className="w-3.5 h-3.5" />
                                  {examRes ? 'Review Result' : 'Start Exam'}
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-200 text-slate-600 text-xs font-bold rounded-lg cursor-not-allowed">
                                  <Lock className="w-3.5 h-3.5" />
                                  Locked ({progress}% / {Math.round(requiredPct)}%)
                                </span>
                              )
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <Unlock className="w-3.5 h-3.5" /> Active ({Math.round(requiredPct)}% gate)
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeExam && (
        <QuizModal
          courseId={activeExam.courseId}
          quiz={activeExam.exam}
          initialResult={activeExam.result}
          mode="exam"
          onClose={() => setActiveExam(null)}
          onQuizCompleted={() => fetchExams()}
        />
      )}
    </div>
  );
};
