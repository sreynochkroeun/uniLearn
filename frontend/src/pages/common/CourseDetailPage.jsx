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
  UserMinus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseService } from '../../api/courseService';
import { QuizModal } from '../../components/quiz/QuizModal';
import { LessonCommentsSection } from '../../components/comments/LessonCommentsSection';

export const CourseDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  // Active quiz modal
  const [activeQuiz, setActiveQuiz] = useState(null);

  // Teacher Modals
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [editCourseData, setEditCourseData] = useState({
    title: '',
    description: '',
    credits: 3,
    semester: '20261',
    status: 'PUBLISHED',
  });

  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDesc, setModuleDesc] = useState('');

  const [uploadingModuleId, setUploadingModuleId] = useState(null);
  const [materialTitle, setMaterialTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Teacher Add Quiz Modal
  const [quizModuleId, setQuizModuleId] = useState(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDesc, setQuizDesc] = useState('');
  const [quizDuration, setQuizDuration] = useState(15);
  const [quizQuestions, setQuizQuestions] = useState([
    {
      type: 'QCM',
      prompt: '',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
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
      const res = await courseService.addModule(id, {
        title: moduleTitle,
        description: moduleDesc,
      });
      setCourse(res.data);
      setShowAddModuleModal(false);
      setModuleTitle('');
      setModuleDesc('');
    } catch (err) {
      alert(err?.message || 'Failed to add module.');
    }
  };

  const handleUploadMaterial = async (e) => {
    e.preventDefault();
    if (!selectedFile || !uploadingModuleId) return;

    setUploading(true);
    try {
      const res = await courseService.uploadMaterial(
        id,
        uploadingModuleId,
        selectedFile,
        materialTitle
      );
      setCourse(res.data);
      setUploadingModuleId(null);
      setSelectedFile(null);
      setMaterialTitle('');
    } catch (err) {
      alert(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddQuestionToQuiz = (type) => {
    setQuizQuestions((prev) => [
      ...prev,
      {
        type,
        prompt: '',
        options: type === 'QCM' ? ['', '', '', ''] : [],
        correctOptionIndex: 0,
        correctAnswer: '',
        explanation: '',
      },
    ]);
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (!quizModuleId) return;

    try {
      const res = await courseService.addQuiz(id, quizModuleId, {
        title: quizTitle,
        description: quizDesc,
        durationMinutes: Number(quizDuration),
        questions: quizQuestions,
      });
      setCourse(res.data);
      setQuizModuleId(null);
      setQuizTitle('');
      setQuizDesc('');
      setQuizQuestions([
        {
          type: 'QCM',
          prompt: '',
          options: ['', '', '', ''],
          correctOptionIndex: 0,
          correctAnswer: '',
          explanation: '',
        },
      ]);
    } catch (err) {
      alert(err?.message || 'Failed to save quiz.');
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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-700" />
            Curriculum & Weekly Syllabus ({course.modules?.length || 0} Modules)
          </h2>
        </div>

        {course.modules && course.modules.length > 0 ? (
          course.modules.map((module) => (
            <div
              key={module.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs transition"
            >
              {/* Module Header */}
              <div className="p-5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                    Week {module.weekNumber}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{module.title}</h3>
                  {module.description && (
                    <p className="text-xs text-slate-500 mt-1">{module.description}</p>
                  )}
                </div>

                {isTeacherOrAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setUploadingModuleId(module.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition"
                    >
                      <Upload className="w-3.5 h-3.5 text-blue-700" /> + Slide
                    </button>
                    <button
                      onClick={() => setQuizModuleId(module.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-purple-700" /> + Quiz
                    </button>
                    <button
                      onClick={() =>
                        setEditingModule({
                          id: module.id,
                          title: module.title,
                          description: module.description || '',
                          weekNumber: module.weekNumber,
                        })
                      }
                      className="p-1.5 text-slate-400 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                      title="Edit Week / Lesson"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteModule(module.id)}
                      className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                      title="Delete Week / Lesson"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Module Content: Lecture Materials & Quizzes */}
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
                              <button
                                onClick={() => handleDeleteQuiz(module.id, quiz.id)}
                                className="p-1.5 text-purple-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                                title="Delete Quiz Checkpoint"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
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
            </div>
          ))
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

      {/* Quiz Modal */}
      {activeQuiz && (
        <QuizModal
          courseId={course.id}
          quiz={activeQuiz.quiz}
          initialResult={activeQuiz.result}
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

      {/* Upload Slide PDF Modal */}
      {uploadingModuleId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Upload Lecture Slide PDF</h3>
            <form onSubmit={handleUploadMaterial} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Display Title (Optional)
                </label>
                <input
                  type="text"
                  value={materialTitle}
                  onChange={(e) => setMaterialTitle(e.target.value)}
                  placeholder="e.g. Lecture 3: 3NF & BCNF Slides"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Select File (.pdf, .pptx, .docx) *
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.pptx,.docx"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUploadingModuleId(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-1.5 bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-blue-800 disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Teacher Add Quiz Modal */}
      {quizModuleId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 my-8 max-h-[90vh] flex flex-col">
            <h3 className="text-base font-bold text-slate-900">Create Auto-Graded Quiz</h3>
            <form onSubmit={handleSaveQuiz} className="space-y-4 overflow-y-auto flex-1 pr-1">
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
                  <div className="flex gap-2">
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
                        <label className="block text-[11px] font-bold text-slate-500 uppercase">
                          Options & Select Correct Answer:
                        </label>
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-${idx}`}
                              checked={q.correctOptionIndex === oIdx}
                              onChange={() =>
                                setQuizQuestions((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, correctOptionIndex: oIdx } : item
                                  )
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
                        ))}
                      </div>
                    )}

                    {q.type === 'FILL_BLANK' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                          Correct Expected Answer:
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
                  onClick={() => setQuizModuleId(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-purple-800"
                >
                  Save Quiz to Module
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

              <div className="grid grid-cols-2 gap-3">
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
    </div>
  );
};
