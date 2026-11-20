import React from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, BookOpen, Users, FileCheck2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const TeacherDashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Instructor Academic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
              Instructor
            </span>
            <span className="text-xs text-slate-500">• Term 2025-2026</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome: {user?.name}</h1>
        </div>

        <Link
          to="/teacher/courses/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Course
        </Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">0</div>
              <div className="text-xs text-slate-500 font-medium">Courses Created</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">0</div>
              <div className="text-xs text-slate-500 font-medium">Enrolled Students</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">0</div>
              <div className="text-xs text-slate-500 font-medium">Pending Submissions</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center py-12 space-y-3">
        <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
        <h3 className="font-semibold text-slate-700">You haven't created any courses yet</h3>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          Start sharing your knowledge by creating your first course with modules and learning materials.
        </p>
        <Link
          to="/teacher/courses/new"
          className="inline-flex items-center gap-1.5 text-blue-700 font-semibold text-sm hover:underline"
        >
          Create your first course →
        </Link>
      </div>
    </div>
  );
};
