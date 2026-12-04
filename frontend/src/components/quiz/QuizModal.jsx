import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle, XCircle, Award, AlertCircle, HelpCircle, ArrowRight, RotateCcw, Clock } from 'lucide-react';
import { courseService } from '../../api/courseService';

const formatCountdown = (totalSeconds) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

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

export const QuizModal = ({
  courseId,
  quiz,
  initialResult,
  mode = 'quiz',
  onClose,
  onQuizCompleted
}) => {
  const isExam = mode === 'exam';
  const durationSeconds = (quiz.durationMinutes || (isExam ? 45 : 15)) * 60;
  const [answers, setAnswers] = useState(initialResult?.studentAnswers || {});
  const [submitting, setSubmitting] = useState(false);
  const [gradingResult, setGradingResult] = useState(initialResult || null);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    if (gradingResult) return;
    if (timeLeft <= 0) {
      if (!submitting) {
        submitAssessment(answersRef.current);
      }
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [gradingResult, timeLeft, submitting]);

  const handleSelectOption = (questionId, optionIndex, allowMultiple = false) => {
    if (gradingResult) return; // Prevent changing after submission
    if (!allowMultiple) {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: String(optionIndex),
      }));
      return;
    }
    setAnswers((prev) => {
      const current = String(prev[questionId] || '')
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s !== '');
      const key = String(optionIndex);
      const next = current.includes(key)
        ? current.filter((x) => x !== key)
        : [...current, key].sort((a, b) => Number(a) - Number(b));
      return {
        ...prev,
        [questionId]: next.join(','),
      };
    });
  };

  const handleTextAnswerChange = (questionId, text) => {
    if (gradingResult) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: text,
    }));
  };

  const submitAssessment = async (currentAnswers) => {
    setError('');
    setSubmitting(true);

    try {
      const response = isExam
        ? await courseService.submitExam(courseId, quiz.id, currentAnswers)
        : await courseService.submitQuiz(courseId, quiz.id, currentAnswers);
      setGradingResult(response.data);
      if (onQuizCompleted) {
        onQuizCompleted(response.data);
      }
    } catch (err) {
      setError(err?.message || 'Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitAssessment(answers);
  };

  const handleRetake = () => {
    setGradingResult(null);
    setAnswers({});
    setError('');
    setTimeLeft(durationSeconds);
  };

  const qcmCount = (quiz.questions || []).filter((q) => q.type === 'QCM').length;
  const fillCount = (quiz.questions || []).filter((q) => q.type === 'FILL_BLANK').length;
  const answeredCount = (quiz.questions || []).filter((q) => {
    const val = answers[q.id];
    return val !== undefined && val !== null && String(val).trim() !== '';
  }).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                {isExam ? `${quiz.type || 'MIDTERM'} Exam` : 'Auto-Graded Quiz'}
              </span>
              <span className="text-xs text-slate-500">• {quiz.durationMinutes || 15} mins duration</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1">{quiz.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            {!gradingResult && (
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                  timeLeft <= 300
                    ? 'bg-red-50 text-red-700 border-red-200 animate-pulse'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
                title="Time Remaining"
              >
                <Clock className="w-3.5 h-3.5" />
                {formatCountdown(timeLeft)}
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Scrollable Question Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Format & Rules Summary */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-800">Format:</span>
              <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">
                {qcmCount} QCM
              </span>
              <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold">
                {fillCount} Fill-in-Blank
              </span>
              <span className="text-slate-500">• Pass: ≥ 50%</span>
            </div>
            <span className="font-bold text-slate-700">
              Answered: {answeredCount} / {quiz.questions?.length || 0}
            </span>
          </div>
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Grading Result Banner (After submission) */}
          {gradingResult && (
            <div
              className={`p-5 rounded-2xl border ${
                gradingResult.percentage >= 50
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${
                      gradingResult.percentage >= 50
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base">
                      {gradingResult.percentage >= 50
                        ? '🎉 Assessment Passed!'
                        : 'Review Required'}
                    </h3>
                    <p className="text-xs opacity-80 mt-0.5">
                      You scored {gradingResult.score} out of {gradingResult.totalPoints} points ({gradingResult.percentage}%) •{' '}
                      <strong>
                        {getGradeInfo(gradingResult.percentage).score10} / 10 (Grade {getGradeInfo(gradingResult.percentage).letter})
                      </strong>
                    </p>
                  </div>
                </div>

                {!isExam && (
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retake Quiz
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Questions List */}
          <form id="quiz-form" onSubmit={handleSubmit} className="space-y-6">
            {quiz.questions && quiz.questions.length > 0 ? (
              quiz.questions.map((q, idx) => {
                const fb = gradingResult?.feedback?.find((f) => f.questionId === q.id);

                return (
                  <div
                    key={q.id || idx}
                    className={`p-5 rounded-xl border transition ${
                      fb
                        ? fb.isCorrect
                          ? 'border-emerald-300 bg-emerald-50/30'
                          : 'border-red-300 bg-red-50/30'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {q.type === 'QCM'
                            ? q.allowMultiple
                              ? 'Multiple Choice (Select all that apply)'
                              : 'Multiple Choice (Select one)'
                            : 'Fill in the blank'}
                        </span>
                      </div>

                      {fb && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            fb.isCorrect
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {fb.isCorrect ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" /> Correct (+{fb.pointsAwarded} pt)
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" /> Incorrect (0 pt)
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-slate-900 mb-4">{q.prompt}</p>

                    {/* Question Type: QCM (Multiple Choice) */}
                    {q.type === 'QCM' && q.options && (
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const selectedTokens = q.allowMultiple
                            ? String(answers[q.id] || '')
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean)
                            : [String(answers[q.id] ?? '')];
                          const isSelected = selectedTokens.includes(String(optIdx));
                          const correctIndices =
                            q.allowMultiple && q.correctOptionIndices?.length > 0
                              ? q.correctOptionIndices
                              : [q.correctOptionIndex];
                          const isCorrectChoice =
                            gradingResult && correctIndices.includes(optIdx);

                          return (
                            <label
                              key={optIdx}
                              className={`flex items-center gap-3 p-3 rounded-lg border text-xs font-medium cursor-pointer transition ${
                                isCorrectChoice
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
                                  : isSelected
                                  ? 'border-blue-600 bg-blue-50/60 text-blue-900'
                                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <input
                                type={q.allowMultiple ? 'checkbox' : 'radio'}
                                name={`question-${q.id}`}
                                checked={isSelected}
                                disabled={!!gradingResult}
                                onChange={() => handleSelectOption(q.id, optIdx, q.allowMultiple)}
                                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="flex-1">{opt}</span>
                              {isCorrectChoice && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                                  Correct Answer
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* Question Type: Fill in the blank */}
                    {q.type === 'FILL_BLANK' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={answers[q.id] || ''}
                          disabled={!!gradingResult}
                          onChange={(e) => handleTextAnswerChange(q.id, e.target.value)}
                          placeholder="Type your answer here..."
                          className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 transition"
                        />
                        {fb && !fb.isCorrect && (
                          <div className="text-xs text-slate-600 mt-1">
                            Expected answer:{' '}
                            <span className="font-bold text-emerald-700">{fb.correctAnswer}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Explanation Box (Display after submitting) */}
                    {fb && fb.explanation && (
                      <div className="mt-3 p-3 bg-slate-100 rounded-lg text-xs text-slate-700 flex items-start gap-2">
                        <HelpCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-800">Explanation: </span>
                          {fb.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="text-center text-xs text-slate-500 py-6">
                No questions added to this quiz yet.
              </p>
            )}
          </form>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            {gradingResult ? 'Close' : 'Cancel'}
          </button>

          {!gradingResult ? (
            <button
              type="submit"
              form="quiz-form"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-sm transition disabled:opacity-50"
            >
              {submitting ? 'Grading...' : 'Submit Answers'}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
            >
              Finish & Return to Course
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
