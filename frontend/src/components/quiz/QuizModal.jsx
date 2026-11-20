import React, { useState } from 'react';
import { X, CheckCircle, XCircle, Award, AlertCircle, HelpCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { courseService } from '../../api/courseService';

export const QuizModal = ({ courseId, quiz, initialResult, onClose, onQuizCompleted }) => {
  const [answers, setAnswers] = useState(initialResult?.studentAnswers || {});
  const [submitting, setSubmitting] = useState(false);
  const [gradingResult, setGradingResult] = useState(initialResult || null);
  const [error, setError] = useState('');

  const handleSelectOption = (questionId, optionIndex) => {
    if (gradingResult) return; // Prevent changing after submission
    setAnswers((prev) => ({
      ...prev,
      [questionId]: String(optionIndex),
    }));
  };

  const handleTextAnswerChange = (questionId, text) => {
    if (gradingResult) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: text,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await courseService.submitQuiz(courseId, quiz.id, answers);
      setGradingResult(response.data);
      if (onQuizCompleted) {
        onQuizCompleted(response.data);
      }
    } catch (err) {
      setError(err?.message || 'Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setGradingResult(null);
    setAnswers({});
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                Auto-Graded Quiz
              </span>
              <span className="text-xs text-slate-500">• {quiz.durationMinutes || 15} mins duration</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1">{quiz.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Scrollable Question Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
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
                      You scored {gradingResult.score} out of {gradingResult.totalPoints} points ({gradingResult.percentage}%)
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retake Quiz
                </button>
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
                          {q.type === 'QCM' ? 'Multiple Choice' : 'Fill in the blank'}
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
                          const isSelected = String(answers[q.id]) === String(optIdx);
                          const isCorrectChoice =
                            gradingResult && q.correctOptionIndex === optIdx;

                          return (
                            <label
                              key={optIdx}
                              onClick={() => handleSelectOption(q.id, optIdx)}
                              className={`flex items-center gap-3 p-3 rounded-lg border text-xs font-medium cursor-pointer transition ${
                                isCorrectChoice
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
                                  : isSelected
                                  ? 'border-blue-600 bg-blue-50/60 text-blue-900'
                                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`question-${q.id}`}
                                checked={isSelected}
                                disabled={!!gradingResult}
                                onChange={() => handleSelectOption(q.id, optIdx)}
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
