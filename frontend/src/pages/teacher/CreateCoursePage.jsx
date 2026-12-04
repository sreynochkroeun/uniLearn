import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PlusCircle, ArrowLeft, BookOpen, AlertCircle } from 'lucide-react';
import { courseService } from '../../api/courseService';

export const CreateCoursePage = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [credits, setCredits] = useState(3);
  const [semester, setSemester] = useState('20261');
  const [totalWeeks, setTotalWeeks] = useState('');
  const [status, setStatus] = useState('PUBLISHED');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await courseService.createCourse({
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description: description.trim(),
        credits: Number(credits),
        semester: semester.trim(),
        totalWeeks: Number(totalWeeks),
        status,
      });

      const newCourseId = response.data?.id;
      if (newCourseId) {
        navigate(`/courses/${newCourseId}`);
      } else {
        navigate('/teacher');
      }
    } catch (err) {
      setError(err?.message || 'Failed to create course. Please verify code uniqueness.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center gap-3">
        <Link
          to="/teacher"
          className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create New University Course</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Set up the course curriculum code, credits, syllabus description, and publishing state.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="grid sm:grid-cols-2 gap-5">
          {/* Course Code */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Course Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. IT3080"
              className="w-full px-3.5 py-2.5 text-xs font-medium uppercase bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 transition"
            />
            <p className="text-[11px] text-slate-400 mt-1">Unique university identifier (e.g., IT3080, CS101)</p>
          </div>

          {/* Credits */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Academic Credits <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="10"
              required
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 transition"
            />
            <p className="text-[11px] text-slate-400 mt-1">Number of credits for this syllabus (usually 2 - 4)</p>
          </div>
        </div>

        {/* Course Title */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
            Course Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Database Systems & SQL Architecture"
            className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 transition"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          {/* Semester */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Semester Code
            </label>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              placeholder="e.g. 20261"
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 transition"
            />
          </div>

          {/* Total Weeks */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Course Duration (Weeks) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="52"
              required
              value={totalWeeks}
              onChange={(e) => setTotalWeeks(e.target.value)}
              placeholder="e.g. 10, 12, 16"
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 transition"
            />
          </div>

          {/* Publishing Status */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Initial Visibility
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 transition"
            >
              <option value="PUBLISHED">Published (Open for Student Enrollment)</option>
              <option value="DRAFT">Draft (Under Construction)</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
            Course Description & Learning Objectives
          </label>
          <textarea
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide a comprehensive syllabus overview, course topics, prerequisites, and learning goals..."
            className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 transition leading-relaxed"
          />
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
          <Link
            to="/teacher"
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-sm transition disabled:opacity-50"
          >
            <PlusCircle className="w-4 h-4" />
            {loading ? 'Creating Course...' : 'Create Course & Build Syllabus'}
          </button>
        </div>
      </form>
    </div>
  );
};
