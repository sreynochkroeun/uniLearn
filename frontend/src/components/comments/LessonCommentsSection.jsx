import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Lock,
  Send,
  User,
  CheckCircle2,
  Clock,
  Trash2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  CornerDownRight
} from 'lucide-react';
import { commentService } from '../../api/commentService';
import { useAuth } from '../../context/AuthContext';

export const LessonCommentsSection = ({
  courseId,
  moduleId,
  weekNumber,
  isTeacherOrAdmin,
  isEnrolled,
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Instructor reply state: { [commentId]: string }
  const [replyInputs, setReplyInputs] = useState({});
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, ANSWERED

  useEffect(() => {
    if (isOpen) {
      fetchComments();
    }
  }, [isOpen, courseId, moduleId]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await commentService.getModuleComments(courseId, moduleId);
      setComments(res.data || []);
    } catch (err) {
      console.error('Failed to load comments', err);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;

    setSubmitting(true);
    try {
      await commentService.createComment(courseId, moduleId, newQuestion.trim(), weekNumber);
      setNewQuestion('');
      fetchComments();
    } catch (err) {
      alert(err?.message || 'Failed to submit question.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (commentId) => {
    const text = replyInputs[commentId]?.trim();
    if (!text) return;

    try {
      await commentService.addReply(courseId, commentId, text);
      setReplyInputs((prev) => ({ ...prev, [commentId]: '' }));
      fetchComments();
    } catch (err) {
      alert(err?.message || 'Failed to send reply.');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await commentService.deleteComment(courseId, commentId);
      fetchComments();
    } catch (err) {
      alert(err?.message || 'Failed to delete inquiry.');
    }
  };

  const pendingCount = comments.filter((c) => c.status === 'PENDING').length;
  const answeredCount = comments.filter((c) => c.status === 'ANSWERED').length;

  const filteredComments = comments.filter((c) => {
    if (filter === 'PENDING') return c.status === 'PENDING';
    if (filter === 'ANSWERED') return c.status === 'ANSWERED';
    return true;
  });

  return (
    <div className="mt-4 pt-3 border-t border-slate-100">
      {/* Accordion Toggle Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition text-left border border-slate-200"
      >
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                {isTeacherOrAdmin
                  ? `Lesson Inquiries & Q&A (Week ${weekNumber})`
                  : `Private Q&A with Instructor (Week ${weekNumber})`}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                <Lock className="w-2.5 h-2.5" />
                {isTeacherOrAdmin ? 'Roster Inquiries' : 'Private & Confidential'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {isTeacherOrAdmin
                ? `${comments.length} student inquiry${comments.length === 1 ? '' : 'ies'} • ${pendingCount} pending`
                : 'Clarify questions, quiz answer keys, or lecture concepts directly with your professor'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isTeacherOrAdmin && pendingCount > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">
              {pendingCount} Pending
            </span>
          )}
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      {/* Expanded Q&A Panel */}
      {isOpen && (
        <div className="mt-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-200 space-y-4">
          {/* Privacy Notice Banner */}
          <div className="flex items-center gap-2 px-3 py-2 bg-blue-50/70 border border-blue-200 rounded-xl text-blue-900 text-xs">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              {isTeacherOrAdmin
                ? 'Instructor View: You can review and respond to inquiries from all students enrolled in this lesson. Responses are delivered privately to each student.'
                : 'Student View: Your questions and the professor’s responses are completely private. Other students cannot see this conversation.'}
            </span>
          </div>

          {/* Instructor Filter Tabs */}
          {isTeacherOrAdmin && comments.length > 0 && (
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setFilter('ALL')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  filter === 'ALL'
                    ? 'bg-blue-700 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                All ({comments.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('PENDING')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  filter === 'PENDING'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                Pending ({pendingCount})
              </button>
              <button
                type="button"
                onClick={() => setFilter('ANSWERED')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  filter === 'ANSWERED'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                Answered ({answeredCount})
              </button>
            </div>
          )}

          {/* Student "Ask Question" Form */}
          {!isTeacherOrAdmin && isEnrolled && (
            <form onSubmit={handleCreateComment} className="space-y-2 bg-white p-3.5 rounded-xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-800">
                Ask your instructor about Week {weekNumber}
              </label>
              <textarea
                rows="3"
                required
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="e.g. Dear Professor, for Quiz Question 2 regarding 3NF, could you please clarify why Option B is incorrect?"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Sending...' : 'Send Private Question'}
                </button>
              </div>
            </form>
          )}

          {/* Comments List */}
          {loading ? (
            <div className="py-6 text-center">
              <div className="w-5 h-5 border-2 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : filteredComments.length > 0 ? (
            <div className="space-y-3">
              {filteredComments.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3"
                >
                  {/* Inquiry Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">
                        {comment.studentName?.charAt(0) || 'S'}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                          <span>{comment.studentName}</span>
                          {isTeacherOrAdmin && (
                            <span className="text-[10px] text-slate-400 font-normal">
                              ({comment.studentEmail})
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-2">
                          <span>
                            {new Date(comment.createdAt).toLocaleDateString()} at{' '}
                            {new Date(comment.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          comment.status === 'ANSWERED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {comment.status === 'ANSWERED' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> Answered
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3" /> Pending Reply
                          </>
                        )}
                      </span>

                      {(isTeacherOrAdmin || user?.id === comment.studentId) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="p-1 text-slate-300 hover:text-red-600 transition"
                          title="Delete inquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inquiry Body */}
                  <div className="text-xs text-slate-800 leading-relaxed pl-10 pr-2 whitespace-pre-wrap">
                    {comment.content}
                  </div>

                  {/* Threaded Replies */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="ml-8 space-y-2 pt-2 border-t border-slate-100">
                      {comment.replies.map((reply, rIdx) => {
                        const isInstructor =
                          reply.authorRole === 'ROLE_TEACHER' || reply.authorRole === 'ROLE_ADMIN';

                        return (
                          <div
                            key={reply.id || rIdx}
                            className={`p-3 rounded-xl border text-xs space-y-1 ${
                              isInstructor
                                ? 'bg-blue-50/60 border-blue-200 text-blue-950'
                                : 'bg-slate-50 border-slate-200 text-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <div className="flex items-center gap-1.5 font-bold">
                                <CornerDownRight className="w-3 h-3 text-slate-400" />
                                <span>{reply.authorName}</span>
                                {isInstructor && (
                                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-700 text-white uppercase">
                                    Instructor
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400">
                                {new Date(reply.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="pl-4 leading-relaxed whitespace-pre-wrap">
                              {reply.content}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Reply Input Box */}
                  {(isTeacherOrAdmin || user?.id === comment.studentId) && (
                    <div className="ml-8 pt-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={replyInputs[comment.id] || ''}
                          onChange={(e) =>
                            setReplyInputs({ ...replyInputs, [comment.id]: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSendReply(comment.id);
                            }
                          }}
                          placeholder={
                            isTeacherOrAdmin
                              ? `Reply as Instructor to ${comment.studentName}...`
                              : 'Add a follow-up clarification...'
                          }
                          className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                        />
                        <button
                          type="button"
                          onClick={() => handleSendReply(comment.id)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                            isTeacherOrAdmin
                              ? 'bg-blue-700 hover:bg-blue-800 text-white'
                              : 'bg-slate-700 hover:bg-slate-800 text-white'
                          }`}
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-slate-400 text-xs italic">
              {isTeacherOrAdmin
                ? 'No inquiries submitted for this lesson yet.'
                : 'You have not submitted any questions for this lesson yet.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
