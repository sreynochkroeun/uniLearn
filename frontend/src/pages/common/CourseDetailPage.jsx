import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Award,
  Clock,
  User,
  PlusCircle,
  FileText,
  HelpCircle,
  CheckCircle,
  ArrowLeft,
  Upload,
  PlayCircle,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckSquare,
  Square,
  Edit,
  Edit3,
  Trash2,
  Users,
  UserPlus,
  UserMinus,
  Lock,
  Unlock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseService } from '../../api/courseService';
import { QuizModal } from '../../components/quiz/QuizModal';
import { LessonCommentsSection } from '../../components/comments/LessonCommentsSection';
import { AiTutorWidget } from '../../components/ai/CourseAiTools';

export const CourseDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  // Active quiz / exam modal
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState('ALL');
  const [expandedWeeks, setExpandedWeeks] = useState({});

  // Teacher Modals
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [editCourseData, setEditCourseData] = useState({
    title: '',
    description: '',
    credits: 3,
    semester: '20261',
    totalWeeks: '',
    status: 'PUBLISHED',
  });

  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [moduleWeekNumber, setModuleWeekNumber] = useState('');
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDesc, setModuleDesc] = useState('');
  const [initializingWeeks, setInitializingWeeks] = useState(false);

  const [uploadingModuleId, setUploadingModuleId] = useState(null);
  const [materialTitle, setMaterialTitle] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');

  // Teacher Add / Edit Quiz or Exam Modal
  const [quizModuleId, setQuizModuleId] = useState(null);
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [examType, setExamType] = useState('MIDTERM');
  const [examRequiredProgress, setExamRequiredProgress] = useState(60);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDesc, setQuizDesc] = useState('');
  const [quizDuration, setQuizDuration] = useState(15);
  const [quizQuestions, setQuizQuestions] = useState([
    {
      type: 'QCM',
      prompt: '',
      options: ['', '', '', ''],
      allowMultiple: false,
      correctOptionIndex: 0,
      correctOptionIndices: [0],
      correctAnswer: '',
      explanation: '',
    },
  ]);

  // Teacher Teaching Team Modal
  const [showInstructorsModal, setShowInstructorsModal] = useState(false);
  const [availableFaculty, setAvailableFaculty] = useState([]);
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [instructorLoading, setInstructorLoading] = useState(false);
  const [instructorError, setInstructorError] = useState('');

  const isTeacherOrAdmin =
    user?.role === 'ROLE_ADMIN' ||
    (user?.role === 'ROLE_TEACHER' &&
      (course?.teacherId === user?.id || course?.teacherIds?.includes(user?.id)));

  const openInstructorsModal = async () => {
    setShowInstructorsModal(true);
    setInstructorError('');
    try {
      const res = await courseService.getAvailableFaculty();
      const faculty = res.data || [];
      setAvailableFaculty(faculty);
      const currentIds = course?.teacherIds || (course?.teacherId ? [course.teacherId] : []);
      const eligible = faculty.filter((f) => !currentIds.includes(f.id));
      if (eligible.length > 0) {
        setSelectedFacultyId(eligible[0].id);
      } else {
        setSelectedFacultyId('');
      }
    } catch (err) {
      console.error('Failed to load faculty list:', err);
    }
  };

  const handleAddInstructor = async (e) => {
    e.preventDefault();
    if (!selectedFacultyId) return;
    setInstructorLoading(true);
    setInstructorError('');
    try {
      const res = await courseService.addInstructor(id, selectedFacultyId);
      setCourse(res.data);
      const currentIds = res.data.teacherIds || [];
      const eligible = availableFaculty.filter((f) => !currentIds.includes(f.id));
      setSelectedFacultyId(eligible.length > 0 ? eligible[0].id : '');
    } catch (err) {
      setInstructorError(err?.message || 'Failed to add instructor.');
    } finally {
      setInstructorLoading(false);
    }
  };

  const handleRemoveInstructor = async (instructorId) => {
    if (!window.confirm('Remove this instructor from the course teaching team?')) return;
    setInstructorLoading(true);
    setInstructorError('');
    try {
      const res = await courseService.removeInstructor(id, instructorId);
      setCourse(res.data);
      const currentIds = res.data.teacherIds || [];
      const eligible = availableFaculty.filter((f) => !currentIds.includes(f.id));
      setSelectedFacultyId(eligible.length > 0 ? eligible[0].id : '');
    } catch (err) {
      setInstructorError(err?.message || 'Failed to remove instructor.');
    } finally {
      setInstructorLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [id, user]);

  const fetchCourseData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseService.getCourseById(id);
      setCourse(res.data);

      if (user?.role === 'ROLE_STUDENT') {
        try {
          const enrollRes = await courseService.getCourseProgress(id);
          setEnrollment(enrollRes.data);
        } catch {
          setEnrollment(null);
        }
      }
    } catch (err) {
      setError(err?.message || 'Failed to load course details.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setEnrolling(true);
    try {
      const res = await courseService.enrollInCourse(id);
      setEnrollment(res.data);
      // refresh course
      fetchCourseData();
    } catch (err) {
      setError(err?.message || 'Enrollment failed.');
    } finally {
      setEnrolling(false);
    }
  };

  const handleTogglePublish = async () => {
    try {
      const res = await courseService.togglePublish(id);
      setCourse(res.data);
    } catch (err) {
      alert(err?.message || 'Failed to toggle status.');
    }
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await courseService.updateCourse(id, {
        code: course.code,
        title: editCourseData.title,
        description: editCourseData.description,
        credits: Number(editCourseData.credits),
        semester: editCourseData.semester,
        totalWeeks: editCourseData.totalWeeks ? Number(editCourseData.totalWeeks) : 0,
        status: editCourseData.status,
      });
      setCourse(res.data);
      setShowEditCourseModal(false);
    } catch (err) {
      alert(err?.message || 'Failed to update course.');
    }
  };

  const handleDeleteCourse = async () => {
    if (!window.confirm('Are you sure you want to permanently delete this course and its entire syllabus?')) {
      return;
    }
    try {
      await courseService.deleteCourse(id);
      navigate('/courses');
    } catch (err) {
      alert(err?.message || 'Failed to delete course.');
    }
  };

  const handleUpdateModule = async (e) => {
    e.preventDefault();
    if (!editingModule) return;
    try {
      const res = await courseService.updateModule(id, editingModule.id, {
        title: editingModule.title,
        description: editingModule.description,
        weekNumber: Number(editingModule.weekNumber),
      });
      setCourse(res.data);
      setEditingModule(null);
    } catch (err) {
      alert(err?.message || 'Failed to update module.');
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm('Are you sure you want to delete this weekly module, its slides, and quizzes?')) {
      return;
    }
    try {
      const res = await courseService.deleteModule(id, moduleId);
      setCourse(res.data);
    } catch (err) {
      alert(err?.message || 'Failed to delete module.');
    }
  };

  const handleDeleteMaterial = async (moduleId, materialId) => {
    if (!window.confirm('Are you sure you want to delete this lecture slide?')) {
      return;
    }
    try {
      const res = await courseService.deleteMaterial(id, moduleId, materialId);
      setCourse(res.data);
    } catch (err) {
      alert(err?.message || 'Failed to delete lecture slide.');
    }
  };

  const handleDeleteQuiz = async (moduleId, quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz checkpoint?')) {
      return;
    }
    try {
      const res = await courseService.deleteQuiz(id, moduleId, quizId);
      setCourse(res.data);
    } catch (err) {
      alert(err?.message || 'Failed to delete quiz.');
    }
  };

  const handleAddModule = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: moduleTitle,
        description: moduleDesc,
      };
      if (moduleWeekNumber) {
        payload.weekNumber = Number(moduleWeekNumber);
      }
      const res = await courseService.addModule(id, payload);
      setCourse(res.data);
      setShowAddModuleModal(false);
      setModuleWeekNumber('');
      setModuleTitle('');
      setModuleDesc('');
    } catch (err) {
      alert(err?.message || 'Failed to add module.');
    }
  };

  const handleInitializeAllWeeks = async () => {
    const targetWeeks = course?.totalWeeks > 0 ? course.totalWeeks : 0;
    if (targetWeeks === 0) return;
    const existingWeeks = new Set((course?.modules || []).map((m) => m.weekNumber));
    const missingWeeks = Array.from({ length: targetWeeks }, (_, i) => i + 1).filter(
      (w) => !existingWeeks.has(w)
    );
    if (missingWeeks.length === 0) return;

    setInitializingWeeks(true);
    try {
      let latestCourse = course;
      for (const weekNum of missingWeeks) {
        const res = await courseService.addModule(id, {
          weekNumber: weekNum,
          title: `Week ${weekNum}: Topic Overview`,
          description: `Weekly materials and quiz for Week ${weekNum}.`,
        });
        latestCourse = res.data;
      }
      setCourse(latestCourse);
    } catch (err) {
      alert(err?.message || `Failed to initialize all ${targetWeeks} weeks.`);
    } finally {
      setInitializingWeeks(false);
    }
  };

  const handleUploadMaterial = async (e) => {
    e.preventDefault();
    if (!selectedFiles.length || !uploadingModuleId) return;

    setUploading(true);
    try {
      let latestCourse = course;
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setUploadProgressText(`Uploading ${i + 1} of ${selectedFiles.length}...`);
        const titleForFile =
          selectedFiles.length === 1
            ? materialTitle
            : materialTitle.trim()
            ? `${materialTitle.trim()} (${i + 1})`
            : '';
        const res = await courseService.uploadMaterial(
          id,
          uploadingModuleId,
          file,
          titleForFile
        );
        latestCourse = res.data;
      }
      setCourse(latestCourse);
      setUploadingModuleId(null);
      setSelectedFiles([]);
      setMaterialTitle('');
    } catch (err) {
      alert(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
      setUploadProgressText('');
    }
  };

  const handleAddQuestionToQuiz = (type) => {
    setQuizQuestions((prev) => [
      ...prev,
      {
        type,
        prompt: '',
        options: type === 'QCM' ? ['', '', '', ''] : [],
        allowMultiple: false,
        correctOptionIndex: 0,
        correctOptionIndices: type === 'QCM' ? [0] : [],
        correctAnswer: '',
        explanation: '',
      },
    ]);
  };

  const resetQuizForm = () => {
    setQuizModuleId(null);
    setEditingQuizId(null);
    setExamModalOpen(false);
    setEditingExamId(null);
    setExamType('MIDTERM');
    setExamRequiredProgress(60);
    setQuizTitle('');
    setQuizDesc('');
    setQuizDuration(15);
    setQuizQuestions([
      {
        type: 'QCM',
        prompt: '',
        options: ['', '', '', ''],
        allowMultiple: false,
        correctOptionIndex: 0,
        correctOptionIndices: [0],
        correctAnswer: '',
        explanation: '',
      },
    ]);
  };

  const openCreateQuizModal = (moduleId) => {
    resetQuizForm();
    setQuizModuleId(moduleId);
  };

  const openEditQuizModal = (moduleId, quiz) => {
    resetQuizForm();
    setQuizModuleId(moduleId);
    setEditingQuizId(quiz.id);
    setQuizTitle(quiz.title || '');
    setQuizDesc(quiz.description || '');
    setQuizDuration(quiz.durationMinutes || 15);
    setQuizQuestions(
      (quiz.questions || []).map((q) => ({
        id: q.id,
        type: q.type || 'QCM',
        prompt: q.prompt || '',
        options: q.type === 'QCM' ? [...(q.options || ['', '', '', ''])] : [],
        allowMultiple: Boolean(q.allowMultiple),
        correctOptionIndex: q.correctOptionIndex ?? 0,
        correctOptionIndices:
          q.type === 'QCM'
            ? q.correctOptionIndices?.length > 0
              ? [...q.correctOptionIndices]
              : [q.correctOptionIndex ?? 0]
            : [],
        correctAnswer: q.correctAnswer || '',
        explanation: q.explanation || '',
      }))
    );
  };

  const openCreateExamModal = () => {
    resetQuizForm();
    setExamModalOpen(true);
    setExamType('MIDTERM');
    setExamRequiredProgress(60);
    setQuizTitle('Midterm Exam');
    setQuizDuration(45);
  };

  const loadStandardExamTemplate = () => {
    const qcmItems = Array.from({ length: 15 }, (_, i) => ({
      type: 'QCM',
      prompt: `Multiple Choice Question ${i + 1}: `,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      allowMultiple: false,
      correctOptionIndex: 0,
      correctOptionIndices: [0],
      correctAnswer: '',
      explanation: '',
    }));
    const fillItems = Array.from({ length: 5 }, (_, i) => ({
      type: 'FILL_BLANK',
      prompt: `Fill-in-the-Blank Question ${i + 1}: ______`,
      options: [],
      allowMultiple: false,
      correctOptionIndex: 0,
      correctOptionIndices: [],
      correctAnswer: '',
      explanation: '',
    }));
    setQuizQuestions([...qcmItems, ...fillItems]);
  };

  const openEditExamModal = (exam) => {
    resetQuizForm();
    setExamModalOpen(true);
    setEditingExamId(exam.id);
    setExamType(exam.type || 'MIDTERM');
    setExamRequiredProgress(exam.requiredProgressPercent ?? 60);
    setQuizTitle(exam.title || '');
    setQuizDesc(exam.description || '');
    setQuizDuration(exam.durationMinutes || 45);
    setQuizQuestions(
      (exam.questions || []).map((q) => ({
        id: q.id,
        type: q.type || 'QCM',
        prompt: q.prompt || '',
        options: q.type === 'QCM' ? [...(q.options || ['', '', '', ''])] : [],
        allowMultiple: Boolean(q.allowMultiple),
        correctOptionIndex: q.correctOptionIndex ?? 0,
        correctOptionIndices:
          q.type === 'QCM'
            ? q.correctOptionIndices?.length > 0
              ? [...q.correctOptionIndices]
              : [q.correctOptionIndex ?? 0]
            : [],
        correctAnswer: q.correctAnswer || '',
        explanation: q.explanation || '',
      }))
    );
  };

  const handleToggleModuleLock = async (moduleId) => {
    try {
      const res = await courseService.toggleModuleLock(id, moduleId);
      setCourse(res.data);
    } catch (err) {
      alert(err?.message || 'Failed to update week lock status.');
    }
  };

  const handleDeleteExam = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) return;
    try {
      const res = await courseService.deleteExam(id, examId);
      setCourse(res.data);
    } catch (err) {
      alert(err?.message || 'Failed to delete exam.');
    }
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (!quizModuleId && !examModalOpen) return;

    try {
      let res;
      if (examModalOpen) {
        const examPayload = {
          type: examType,
          title: quizTitle,
          description: quizDesc,
          durationMinutes: Number(quizDuration),
          requiredProgressPercent: Number(examRequiredProgress),
          questions: quizQuestions,
        };
        res = editingExamId
          ? await courseService.updateExam(id, editingExamId, examPayload)
          : await courseService.addExam(id, examPayload);
      } else {
        const payload = {
          title: quizTitle,
          description: quizDesc,
          durationMinutes: Number(quizDuration),
          questions: quizQuestions,
        };
        res = editingQuizId
          ? await courseService.updateQuiz(id, quizModuleId, editingQuizId, payload)
          : await courseService.addQuiz(id, quizModuleId, payload);
      }
      setCourse(res.data);
      resetQuizForm();
    } catch (err) {
      alert(err?.message || 'Failed to save.');
    }
  };

  const handleMarkMaterialRead = async (materialId) => {
    try {
      const res = await courseService.markMaterialRead(id, materialId);
      setEnrollment(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-2 border-blue-800 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-2" />
        <h2 className="text-lg font-bold text-slate-800">Course Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">{error}</p>
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-blue-700"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Course Catalog
        </Link>
      </div>
    );
  }

  const isEnrolled = !!enrollment;
  const midtermExam = (course.exams || []).find(
    (e) => e.type?.toUpperCase() === 'MIDTERM'
  );
  const hasFinishedMidterm = Boolean(
    midtermExam && enrollment?.examResults?.some((r) => r.quizId === midtermExam.id)
  );
  const totalCourseWeeks = Math.max(
    course.totalWeeks > 0 ? course.totalWeeks : 0,
    ...(course.modules || []).map((m) => m.weekNumber || 0),
    0
  );
  const midtermCutoffWeek = Math.ceil(totalCourseWeeks * 0.6);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Course Directory
        </Link>

        {isTeacherOrAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={openInstructorsModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold rounded-lg shadow-2xs transition"
              title="Manage Course Teaching Team"
            >
              <Users className="w-3.5 h-3.5 text-blue-700" />
              Teaching Team ({course.teacherNames?.length || 1})
            </button>
            <button
              onClick={() => {
                setEditCourseData({
                  title: course.title,
                  description: course.description || '',
                  credits: course.credits || 3,
                  semester: course.semester || '20261',
                  totalWeeks: course.totalWeeks > 0 ? course.totalWeeks : '',
                  status: course.status,
                });
                setShowEditCourseModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold rounded-lg shadow-2xs transition"
            >
              <Edit3 className="w-3.5 h-3.5 text-blue-700" /> Edit Course
            </button>
            <button
              onClick={handleTogglePublish}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                course.status === 'PUBLISHED'
                  ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                  : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
              }`}
            >
              {course.status === 'PUBLISHED' ? 'Set to Draft' : 'Publish Course'}
            </button>
            <button
              onClick={() => setShowAddModuleModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg transition"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Add Week Module
            </button>
            <button
              onClick={handleDeleteCourse}
              className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
              title="Delete Course"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Course Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-100 text-blue-800">
            {course.code}
          </span>
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
            {course.credits} Credits
          </span>
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
            Semester {course.semester}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
              course.status === 'PUBLISHED'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {course.status}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
          {course.title}
        </h1>

        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          {course.description || 'No course overview description provided.'}
        </p>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-800 flex items-center justify-center font-bold text-sm border border-blue-200">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800">
                {course.teacherNames?.length > 0
                  ? course.teacherNames
                      .map((name, i) => `${name}${course.teacherInstitutionalIds?.[i] ? ` [${course.teacherInstitutionalIds[i]}]` : ''}`)
                      .join(' • ')
                  : `${course.teacherName || 'Faculty Instructors'}${course.teacherInstitutionalIds?.[0] ? ` [${course.teacherInstitutionalIds[0]}]` : ''}`}
              </div>
              <div className="text-[11px] text-slate-500">
                Teaching Team ({course.teacherNames?.length || 1})
                {course.teacherEmails?.length
                  ? ` • ${course.teacherEmails.join(', ')}`
                  : course.teacherEmail
                  ? ` • ${course.teacherEmail}`
                  : ''}
              </div>
            </div>
          </div>

          {/* Student Enrollment State */}
          {!isTeacherOrAdmin && (
            <div>
              {isEnrolled ? (
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Your Progress
                    </div>
                    <div className="text-sm font-extrabold text-blue-700">
                      {enrollment.progressPercent}% Completed
                    </div>
                  </div>
                  <div className="w-24 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${enrollment.progressPercent}%` }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-2xs transition disabled:opacity-50"
                >
                  {enrolling ? 'Enrolling...' : 'Enroll in this Course'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Syllabus / Weekly Modules */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-700" />
            Curriculum & Weekly Syllabus (
            {course.totalWeeks > 0
              ? `${course.modules?.length || 0} / ${course.totalWeeks} Weeks`
              : `${course.modules?.length || 0} Weeks`}
            )
          </h2>

          {isTeacherOrAdmin && course.totalWeeks > 0 && (course.modules?.length || 0) < course.totalWeeks && (
            <button
              type="button"
              onClick={handleInitializeAllWeeks}
              disabled={initializingWeeks}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold rounded-lg transition disabled:opacity-50 self-start sm:self-center"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              {initializingWeeks
                ? 'Creating Weeks...'
                : `+ Generate All ${course.totalWeeks} Weeks`}
            </button>
          )}

          {isTeacherOrAdmin && !(course.totalWeeks > 0) && (
            <button
              type="button"
              onClick={() => {
                setEditCourseData({
                  title: course.title,
                  description: course.description || '',
                  credits: course.credits || 3,
                  semester: course.semester || '20261',
                  totalWeeks: '',
                  status: course.status,
                });
                setShowEditCourseModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold rounded-lg transition self-start sm:self-center"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Set Total Weeks
            </button>
          )}
        </div>

        {/* Compact Syllabus Filter & Expand/Collapse Bar */}
        {course.modules && course.modules.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <label htmlFor="week-filter-select" className="text-xs font-bold text-slate-500">
                Jump to:
              </label>
              <select
                id="week-filter-select"
                value={selectedWeek}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedWeek(val);
                  if (val !== 'ALL') {
                    setExpandedWeeks((prev) => ({ ...prev, [val]: true }));
                  }
                }}
                className="text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="ALL">All Weeks ({course.modules.length})</option>
                {course.modules.map((mod) => (
                  <option key={mod.id} value={mod.id}>
                    Week {mod.weekNumber}: {mod.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = {};
                  course.modules.forEach((m) => {
                    next[m.id] = true;
                  });
                  setExpandedWeeks(next);
                }}
                className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = {};
                  course.modules.forEach((m) => {
                    next[m.id] = false;
                  });
                  setExpandedWeeks(next);
                }}
                className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              >
                Collapse All
              </button>
            </div>
          </div>
        )}

        {/* Midterm Prerequisite Notice Banner for Students */}
        {isEnrolled && !isTeacherOrAdmin && midtermExam && !hasFinishedMidterm && totalCourseWeeks > midtermCutoffWeek && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Award className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950 space-y-0.5">
                <div className="font-bold">
                  {(enrollment?.progressPercent || 0) >= (midtermExam.requiredProgressPercent ?? 60)
                    ? `🎉 You reached ${Math.round(enrollment?.progressPercent || 0)}%! Complete the Midterm Exam to unlock Weeks ${midtermCutoffWeek + 1}–${totalCourseWeeks}.`
                    : `Midterm Gate: Finish Weeks 1–${midtermCutoffWeek} (${Math.round(midtermExam.requiredProgressPercent ?? 60)}% of course) and complete the Midterm Exam before starting Weeks ${midtermCutoffWeek + 1}–${totalCourseWeeks}.`}
                </div>
                <p className="text-[11px] text-amber-800">
                  Required Exam: <strong>{midtermExam.title}</strong> • Your progress:{' '}
                  <strong>{Math.round(enrollment?.progressPercent || 0)}%</strong> /{' '}
                  {Math.round(midtermExam.requiredProgressPercent ?? 60)}%
                </p>
              </div>
            </div>

            {(enrollment?.progressPercent || 0) >= (midtermExam.requiredProgressPercent ?? 60) && (
              <button
                type="button"
                onClick={() => setActiveQuiz({ quiz: midtermExam, result: null, mode: 'exam' })}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs transition shrink-0 self-start sm:self-center"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Take Midterm Exam
              </button>
            )}
          </div>
        )}

        {course.modules && course.modules.length > 0 ? (
          course.modules
            .filter((module) => selectedWeek === 'ALL' || module.id === selectedWeek)
            .map((module, moduleIdx) => {
              const isWeekLocked = module.unlocked === false;
              const isMidtermGated =
                !isTeacherOrAdmin &&
                Boolean(midtermExam) &&
                !hasFinishedMidterm &&
                module.weekNumber > midtermCutoffWeek;
              const modItemIds = [
                ...(module.materials || []).map((m) => m.id),
                ...(module.quizzes || []).map((q) => q.id),
              ];
              const isWeekDone =
                isEnrolled &&
                modItemIds.length > 0 &&
                modItemIds.every((itemId) => enrollment?.completedItemIds?.includes(itemId));
              const isExpanded =
                selectedWeek !== 'ALL'
                  ? expandedWeeks[module.id] ?? true
                  : expandedWeeks[module.id] ?? moduleIdx === 0;
              const slideCount = module.materials?.length || 0;
              const quizCount = module.quizzes?.length || 0;

              return (
            <div
              key={module.id}
              className={`bg-white border rounded-2xl overflow-hidden shadow-2xs transition ${
                isWeekLocked || isMidtermGated ? 'border-slate-200 opacity-95' : 'border-slate-200'
              }`}
            >
              {/* Module Header (Accordion Toggle) */}
              <div
                role="button"
                tabIndex={0}
                onClick={() =>
                  setExpandedWeeks((prev) => ({ ...prev, [module.id]: !isExpanded }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpandedWeeks((prev) => ({ ...prev, [module.id]: !isExpanded }));
                  }
                }}
                className={`p-4 sm:p-5 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  isExpanded ? 'border-b border-slate-200' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                      Week {module.weekNumber}
                    </span>
                    {isWeekLocked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </span>
                    ) : isMidtermGated ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        <Lock className="w-2.5 h-2.5" /> Requires Midterm Exam
                      </span>
                    ) : isWeekDone ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle className="w-2.5 h-2.5" /> Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <Unlock className="w-2.5 h-2.5" /> Open
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 font-medium">
                      • {slideCount} {slideCount === 1 ? 'slide' : 'slides'} • {quizCount}{' '}
                      {quizCount === 1 ? 'quiz' : 'quizzes'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{module.title}</h3>
                  {isExpanded && module.description && (
                    <p className="text-xs text-slate-500 mt-1">{module.description}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {isTeacherOrAdmin && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleModuleLock(module.id);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 border text-xs font-semibold rounded-lg shadow-2xs transition ${
                          isWeekLocked
                            ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800'
                            : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-800'
                        }`}
                        title={isWeekLocked ? 'Unlock Week for Students' : 'Lock Week'}
                      >
                        {isWeekLocked ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" /> Unlock Week
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Lock Week
                          </>
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setUploadingModuleId(module.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition"
                      >
                        <Upload className="w-3.5 h-3.5 text-blue-700" /> + Slide
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openCreateQuizModal(module.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-purple-700" /> + Quiz
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingModule({
                            id: module.id,
                            title: module.title,
                            description: module.description || '',
                            weekNumber: module.weekNumber,
                          });
                        }}
                        className="p-1.5 text-slate-400 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                        title="Edit Week / Lesson"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteModule(module.id);
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                        title="Delete Week / Lesson"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <span className="p-1 text-slate-400">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </div>
              </div>

              {/* Module Content: Lecture Materials & Quizzes */}
              {isExpanded && ((isWeekLocked || isMidtermGated) && !isTeacherOrAdmin ? (
                <div className="p-6 text-center bg-slate-50/50 space-y-2.5">
                  <Lock className="w-7 h-7 text-amber-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">
                    {isWeekLocked
                      ? `Week ${module.weekNumber} is currently locked by your instructor.`
                      : `Finish the Midterm Exam (${midtermExam?.title}) first to unlock Week ${module.weekNumber}.`}
                  </p>
                  <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                    {isWeekLocked
                      ? 'Materials and quizzes will become available once the instructor unlocks this week.'
                      : `Weeks ${midtermCutoffWeek + 1}–${totalCourseWeeks} (the second half of this course) unlock automatically after you complete the Midterm Exam.`}
                  </p>
                  {!isWeekLocked &&
                    isMidtermGated &&
                    (enrollment?.progressPercent || 0) >= (midtermExam?.requiredProgressPercent ?? 60) && (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveQuiz({ quiz: midtermExam, result: null, mode: 'exam' })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs transition"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        Take Midterm Exam Now
                      </button>
                    )}
                </div>
              ) : (
              <div className="p-5 space-y-4">
                {/* 1. Materials List */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Lecture Slides & Reading
                  </div>

                  {module.materials && module.materials.length > 0 ? (
                    module.materials.map((mat) => {
                      const isRead = enrollment?.completedItemIds?.includes(mat.id);

                      return (
                        <div
                          key={mat.id}
                          className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div>
                              <a
                                href={`http://localhost:8080${mat.fileUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold text-slate-800 hover:text-blue-700 transition"
                              >
                                {mat.title}
                              </a>
                              <div className="text-[10px] text-slate-400">
                                {mat.originalFileName} • {Math.round((mat.fileSize || 0) / 1024)} KB
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            {isEnrolled && (
                              <button
                                onClick={() => handleMarkMaterialRead(mat.id)}
                                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-700"
                              >
                                {isRead ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400" />
                                )}
                                <span className={isRead ? 'text-emerald-700 font-bold' : ''}>
                                  {isRead ? 'Completed' : 'Mark as Read'}
                                </span>
                              </button>
                            )}

                            <a
                              href={`http://localhost:8080${mat.fileUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
                            >
                              Download PDF
                            </a>

                            {isTeacherOrAdmin && (
                              <button
                                onClick={() => handleDeleteMaterial(module.id, mat.id)}
                                className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                                title="Delete Lecture Slide"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-slate-400 italic">No lecture slides uploaded yet.</p>
                  )}
                </div>

                {/* 2. Quizzes List */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Knowledge Checkpoint Quizzes
                  </div>

                  {module.quizzes && module.quizzes.length > 0 ? (
                    module.quizzes.map((quiz) => {
                      const quizRes = enrollment?.quizResults?.find((r) => r.quizId === quiz.id);

                      return (
                        <div
                          key={quiz.id}
                          className="flex items-center justify-between p-3.5 bg-purple-50/40 border border-purple-200 rounded-xl"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 text-purple-700 rounded-lg">
                              <HelpCircle className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900">{quiz.title}</div>
                              <div className="text-[10px] text-slate-500">
                                {quiz.questions?.length || 0} Questions (QCM & Fill-in) •{' '}
                                {quiz.durationMinutes || 15} mins
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            {quizRes && (
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                Score: {quizRes.score}/{quizRes.totalPoints} ({quizRes.percentage}%)
                              </span>
                            )}

                            <button
                              onClick={() => {
                                if (!isEnrolled && !isTeacherOrAdmin) {
                                  alert('Please enroll in this course first to take quizzes!');
                                  return;
                                }
                                setActiveQuiz({ quiz, result: quizRes });
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-lg shadow-2xs transition"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                              {quizRes ? 'Review / Retake' : 'Start Quiz'}
                            </button>

                            {isTeacherOrAdmin && (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openEditQuizModal(module.id, quiz)}
                                  className="p-1.5 text-purple-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                                  title="Edit Quiz Checkpoint"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteQuiz(module.id, quiz.id)}
                                  className="p-1.5 text-purple-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                                  title="Delete Quiz Checkpoint"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-slate-400 italic">No quizzes added yet.</p>
                  )}
                </div>

                {/* 3. Lesson Q&A & Clarifications (Strictly Private Student-Teacher Channel) */}
                <LessonCommentsSection
                  courseId={course.id}
                  moduleId={module.id}
                  weekNumber={module.weekNumber}
                  isTeacherOrAdmin={isTeacherOrAdmin}
                  isEnrolled={isEnrolled}
                />
              </div>
              ))}
            </div>
              );
            })
        ) : (
          <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-300 text-center py-12 space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No Weekly Modules Yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {isTeacherOrAdmin
                ? 'Click "+ Add Week Module" above to start building your course syllabus.'
                : 'The instructor has not added weekly modules to this course yet.'}
            </p>
          </div>
        )}
      </div>

      {/* Exams & Assessments Section (60% Course Completion Gate for Midterm) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              Exams & Formal Assessments
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Midterm exams unlock automatically once students complete at least 60% of the course.
            </p>
          </div>

          {isTeacherOrAdmin && (
            <button
              onClick={openCreateExamModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
            >
              <PlusCircle className="w-4 h-4" />
              + Add Midterm / Final Exam
            </button>
          )}
        </div>

        {course.exams && course.exams.length > 0 ? (
          <div className="space-y-3">
            {course.exams.map((exam) => {
              const requiredPct = exam.requiredProgressPercent ?? 60;
              const currentPct = Math.round(enrollment?.progressPercent || 0);
              const isExamUnlocked = isTeacherOrAdmin || (isEnrolled && (enrollment?.progressPercent || 0) >= requiredPct);
              const examRes = enrollment?.examResults?.find((r) => r.quizId === exam.id);

              return (
                <div
                  key={exam.id}
                  className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800">
                        {exam.type || 'MIDTERM'} EXAM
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

                    {isEnrolled && !isTeacherOrAdmin && (
                      <div className="pt-1 flex items-center gap-2 max-w-xs">
                        <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isExamUnlocked ? 'bg-emerald-600' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.min(100, Math.round((currentPct / requiredPct) * 100))}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-600">
                          {currentPct}% / {Math.round(requiredPct)}%
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {examRes && (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                        Score: {examRes.score}/{examRes.totalPoints} ({examRes.percentage}%)
                      </span>
                    )}

                    {isTeacherOrAdmin ? (
                      <>
                        <button
                          onClick={() => setActiveQuiz({ quiz: exam, result: examRes, mode: 'exam' })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition"
                        >
                          <PlayCircle className="w-3.5 h-3.5" /> Preview
                        </button>
                        <button
                          onClick={() => openEditExamModal(exam)}
                          className="p-1.5 text-amber-700 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                          title="Edit Exam"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteExam(exam.id)}
                          className="p-1.5 text-amber-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                          title="Delete Exam"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : !isEnrolled ? (
                      <span className="text-xs text-slate-400 italic">Enroll to unlock</span>
                    ) : isExamUnlocked ? (
                      <button
                        onClick={() => setActiveQuiz({ quiz: exam, result: examRes, mode: 'exam' })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs transition"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        {examRes ? 'Review Result' : 'Start Exam'}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-200 text-slate-600 text-xs font-bold rounded-lg cursor-not-allowed">
                        <Lock className="w-3.5 h-3.5" />
                        Finish {Math.round(requiredPct)}% to Unlock ({Math.max(0, Math.round(requiredPct) - currentPct)}% left)
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">
            {isTeacherOrAdmin
              ? 'No exams added yet. Click "+ Add Midterm / Final Exam" to create a 60%-gated Midterm Exam.'
              : 'No exams have been scheduled for this course yet.'}
          </p>
        )}
      </div>

      {/* Quiz / Exam Modal */}
      {activeQuiz && (
        <QuizModal
          courseId={course.id}
          quiz={activeQuiz.quiz}
          initialResult={activeQuiz.result}
          mode={activeQuiz.mode || 'quiz'}
          onClose={() => setActiveQuiz(null)}
          onQuizCompleted={() => fetchCourseData()}
        />
      )}

      {/* Add Module Modal */}
      {showAddModuleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Add Weekly Module</h3>
            <form onSubmit={handleAddModule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Module Title *
                </label>
                <input
                  type="text"
                  required
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  placeholder="e.g. Week 3: Normalization & Functional Dependencies"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={moduleDesc}
                  onChange={(e) => setModuleDesc(e.target.value)}
                  placeholder="Summary of this week's topics..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModuleModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-blue-800"
                >
                  Add Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Slide PDF Modal (Supports Multiple Files) */}
      {uploadingModuleId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Upload Lecture Slides</h3>
            <form onSubmit={handleUploadMaterial} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Display Title (Optional)
                </label>
                <input
                  type="text"
                  value={materialTitle}
                  onChange={(e) => setMaterialTitle(e.target.value)}
                  placeholder="Leave blank to use each file's name"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Select File(s) (.pdf, .pptx, .docx) *
                </label>
                <input
                  type="file"
                  multiple
                  required={selectedFiles.length === 0}
                  accept=".pdf,.pptx,.docx"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    setSelectedFiles((prev) => [...prev, ...files]);
                    e.target.value = '';
                  }}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {selectedFiles.length > 0 && (
                <div className="max-h-36 overflow-y-auto space-y-1.5 border border-slate-200 rounded-xl p-2.5 bg-slate-50">
                  <div className="text-[11px] font-bold text-slate-600 uppercase">
                    Selected Slides ({selectedFiles.length})
                  </div>
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                    >
                      <span className="truncate font-medium text-slate-800">{file.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-red-500 hover:text-red-700 text-[11px] font-semibold shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setUploadingModuleId(null);
                    setSelectedFiles([]);
                    setMaterialTitle('');
                  }}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || selectedFiles.length === 0}
                  className="px-4 py-1.5 bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-blue-800 disabled:opacity-50"
                >
                  {uploading
                    ? uploadProgressText || 'Uploading...'
                    : `Upload ${selectedFiles.length || ''} Slide${selectedFiles.length === 1 ? '' : 's'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Teacher Add / Edit Quiz or Exam Modal */}
      {(quizModuleId || examModalOpen) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 my-8 max-h-[90vh] flex flex-col">
            <h3 className="text-base font-bold text-slate-900">
              {examModalOpen
                ? editingExamId
                  ? 'Edit Course Exam'
                  : 'Create Course Exam'
                : editingQuizId
                ? 'Edit Auto-Graded Quiz'
                : 'Create Auto-Graded Quiz'}
            </h3>
            <form onSubmit={handleSaveQuiz} className="space-y-4 overflow-y-auto flex-1 pr-1">
              {examModalOpen && (
                <div className="grid sm:grid-cols-2 gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Exam Type
                    </label>
                    <select
                      value={examType}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExamType(val);
                        if (!editingExamId) {
                          setExamRequiredProgress(val === 'MIDTERM' ? 60 : 80);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="MIDTERM">Midterm Exam</option>
                      <option value="FINAL">Final Exam</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Required Course Completion (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={examRequiredProgress}
                      onChange={(e) => setExamRequiredProgress(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="e.g. Week 2 Knowledge Check"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="60"
                    value={quizDuration}
                    onChange={(e) => setQuizDuration(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Questions */}
              <div className="space-y-4 pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Questions ({quizQuestions.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {examModalOpen && (
                      <button
                        type="button"
                        onClick={loadStandardExamTemplate}
                        className="px-2.5 py-1 bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-bold rounded-md"
                      >
                        ⚡ Load 15 QCM + 5 Fill-in Template
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAddQuestionToQuiz('QCM')}
                      className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold rounded-md"
                    >
                      + Add Multiple Choice
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddQuestionToQuiz('FILL_BLANK')}
                      className="px-2.5 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold rounded-md"
                    >
                      + Add Fill-in-Blank
                    </button>
                  </div>
                </div>

                {quizQuestions.map((q, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">
                        Question {idx + 1} ({q.type === 'QCM' ? 'Multiple Choice' : 'Fill in Blank'})
                      </span>
                      {quizQuestions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuizQuestions((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-red-500 hover:text-red-700 text-xs font-semibold"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      required
                      value={q.prompt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuizQuestions((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, prompt: val } : item))
                        );
                      }}
                      placeholder="Type the question prompt..."
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />

                    {q.type === 'QCM' && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="block text-[11px] font-bold text-slate-500 uppercase">
                            {q.allowMultiple
                              ? 'Options & Check All Correct Answers:'
                              : 'Options & Select One Correct Answer:'}
                          </label>
                          <div className="inline-flex rounded-lg border border-slate-300 bg-white overflow-hidden text-[11px] font-semibold">
                            <button
                              type="button"
                              onClick={() =>
                                setQuizQuestions((prev) =>
                                  prev.map((item, i) => {
                                    if (i !== idx) return item;
                                    const firstIdx = item.correctOptionIndices?.[0] ?? item.correctOptionIndex ?? 0;
                                    return {
                                      ...item,
                                      allowMultiple: false,
                                      correctOptionIndex: firstIdx,
                                      correctOptionIndices: [firstIdx],
                                    };
                                  })
                                )
                              }
                              className={`px-2.5 py-1 transition ${
                                !q.allowMultiple
                                  ? 'bg-blue-700 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              Single Answer
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setQuizQuestions((prev) =>
                                  prev.map((item, i) => {
                                    if (i !== idx) return item;
                                    const current =
                                      item.correctOptionIndices?.length > 0
                                        ? item.correctOptionIndices
                                        : [item.correctOptionIndex ?? 0];
                                    return {
                                      ...item,
                                      allowMultiple: true,
                                      correctOptionIndices: current,
                                    };
                                  })
                                )
                              }
                              className={`px-2.5 py-1 transition ${
                                q.allowMultiple
                                  ? 'bg-blue-700 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              Multiple Answers
                            </button>
                          </div>
                        </div>

                        {q.options.map((opt, oIdx) => {
                          const selectedIndices =
                            q.correctOptionIndices?.length > 0
                              ? q.correctOptionIndices
                              : [q.correctOptionIndex ?? 0];
                          const isChecked = q.allowMultiple
                            ? selectedIndices.includes(oIdx)
                            : q.correctOptionIndex === oIdx;

                          return (
                            <div key={oIdx} className="flex items-center gap-2">
                              <input
                                type={q.allowMultiple ? 'checkbox' : 'radio'}
                                name={`correct-${idx}`}
                                checked={isChecked}
                                onChange={() =>
                                  setQuizQuestions((prev) =>
                                    prev.map((item, i) => {
                                      if (i !== idx) return item;
                                      if (!item.allowMultiple) {
                                        return {
                                          ...item,
                                          correctOptionIndex: oIdx,
                                          correctOptionIndices: [oIdx],
                                        };
                                      }
                                      const cur =
                                        item.correctOptionIndices?.length > 0
                                          ? item.correctOptionIndices
                                          : [item.correctOptionIndex ?? 0];
                                      const exists = cur.includes(oIdx);
                                      const next = exists
                                        ? cur.filter((x) => x !== oIdx)
                                        : [...cur, oIdx].sort((a, b) => a - b);
                                      if (next.length === 0) return item;
                                      return {
                                        ...item,
                                        correctOptionIndices: next,
                                        correctOptionIndex: next[0],
                                      };
                                    })
                                  )
                                }
                              />
                              <input
                                type="text"
                                required
                                value={opt}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setQuizQuestions((prev) =>
                                    prev.map((item, i) => {
                                      if (i !== idx) return item;
                                      const newOpts = [...item.options];
                                      newOpts[oIdx] = val;
                                      return { ...item, options: newOpts };
                                    })
                                  );
                                }}
                                placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                                className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {q.type === 'FILL_BLANK' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                          Correct Expected Answer (case-insensitive: uppercase &amp; lowercase accepted):
                        </label>
                        <input
                          type="text"
                          required
                          value={q.correctAnswer}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuizQuestions((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, correctAnswer: val } : item
                              )
                            );
                          }}
                          placeholder="e.g. SQL, primary key, sprint..."
                          className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                        />
                      </div>
                    )}

                    <div>
                      <input
                        type="text"
                        value={q.explanation}
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuizQuestions((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, explanation: val } : item
                            )
                          );
                        }}
                        placeholder="Explanation to show student after quiz submission (optional)..."
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg italic"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={resetQuizForm}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-purple-800"
                >
                  {examModalOpen
                    ? editingExamId
                      ? 'Update Exam'
                      : 'Save Exam to Course'
                    : editingQuizId
                    ? 'Update Quiz'
                    : 'Save Quiz to Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Course Modal */}
      {showEditCourseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-blue-700" /> Edit Course Overview
            </h3>
            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  value={editCourseData.title}
                  onChange={(e) =>
                    setEditCourseData({ ...editCourseData, title: e.target.value })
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
                    value={editCourseData.credits}
                    onChange={(e) =>
                      setEditCourseData({ ...editCourseData, credits: e.target.value })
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
                    value={editCourseData.semester}
                    onChange={(e) =>
                      setEditCourseData({ ...editCourseData, semester: e.target.value })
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
                    value={editCourseData.totalWeeks}
                    onChange={(e) =>
                      setEditCourseData({ ...editCourseData, totalWeeks: e.target.value })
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
                  value={editCourseData.status}
                  onChange={(e) =>
                    setEditCourseData({ ...editCourseData, status: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                >
                  <option value="DRAFT">DRAFT (Hidden from Students)</option>
                  <option value="PUBLISHED">PUBLISHED (Available in Catalog)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Course Description
                </label>
                <textarea
                  rows="4"
                  value={editCourseData.description}
                  onChange={(e) =>
                    setEditCourseData({ ...editCourseData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditCourseModal(false)}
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

      {/* Edit Module Modal */}
      {editingModule && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Edit className="w-4 h-4 text-blue-700" /> Edit Week / Lesson
            </h3>
            <form onSubmit={handleUpdateModule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Week Number
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={editingModule.weekNumber}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, weekNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Module Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingModule.title}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={editingModule.description}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingModule(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-blue-800"
                >
                  Update Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Instructors / Teaching Team Modal */}
      {showInstructorsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Course Teaching Team</h3>
                  <p className="text-[11px] text-slate-500">
                    All instructors have full egalitarian rights to manage this course.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowInstructorsModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none p-1"
              >
                ✕
              </button>
            </div>

            {instructorError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{instructorError}</span>
              </div>
            )}

            {/* Current Instructors List */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Assigned Instructors ({course.teacherNames?.length || 1})
              </label>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                {(course.teacherIds?.length ? course.teacherIds : [course.teacherId]).map(
                  (tId, idx) => {
                    const tName =
                      course.teacherNames?.[idx] || course.teacherName || 'Instructor';
                    const tEmail = course.teacherEmails?.[idx] || course.teacherEmail;
                    const canRemove = (course.teacherIds?.length || 1) > 1;

                    return (
                      <div
                        key={tId || idx}
                        className="p-3 bg-white flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center shrink-0">
                            {tName.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-slate-800 truncate">{tName}</p>
                              {course.teacherInstitutionalIds?.[idx] && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                  {course.teacherInstitutionalIds[idx]}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 truncate">{tEmail}</p>
                          </div>
                        </div>

                        <div>
                          {canRemove ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveInstructor(tId)}
                              disabled={instructorLoading}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition disabled:opacity-50"
                              title="Remove from teaching team"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-500 rounded">
                              Sole Instructor
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* Add Instructor Section */}
            <form onSubmit={handleAddInstructor} className="space-y-3 pt-3 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Add Faculty Member
              </label>

              {(() => {
                const currentIds = course.teacherIds || (course.teacherId ? [course.teacherId] : []);
                const eligibleFaculty = availableFaculty.filter((f) => !currentIds.includes(f.id));

                if (eligibleFaculty.length === 0) {
                  return (
                    <p className="text-xs text-slate-500 italic">
                      All available faculty members are already assigned to this course.
                    </p>
                  );
                }

                return (
                  <div className="flex gap-2">
                    <select
                      value={selectedFacultyId}
                      onChange={(e) => setSelectedFacultyId(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 bg-white"
                      disabled={instructorLoading}
                    >
                      {eligibleFaculty.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.institutionalId ? `[${f.institutionalId}] ` : ''}
                          {f.name} ({f.email})
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={instructorLoading || !selectedFacultyId}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition disabled:opacity-50 shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {instructorLoading ? 'Adding...' : 'Add to Team'}
                    </button>
                  </div>
                );
              })()}
            </form>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstructorsModal(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {(isEnrolled || isTeacherOrAdmin) && (
        <AiTutorWidget course={course} />
      )}
    </div>
  );
};
