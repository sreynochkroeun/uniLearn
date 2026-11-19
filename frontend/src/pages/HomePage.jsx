import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  Calendar,
  FileText,
  Clock,
  CheckCircle2,
  Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  const getDashboardPath = () => {
    if (user?.role === 'ROLE_ADMIN') return '/admin';
    if (user?.role === 'ROLE_TEACHER') return '/teacher';
    return '/dashboard';
  };

  return (
    <div className="space-y-10 py-4">
      {/* University Institutional Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold">
            <GraduationCap className="w-4 h-4 text-blue-700" />
            Official University Academic System • Term 2025-2026
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Welcome to <span className="text-blue-700">uniLearn</span> Academic Portal
          </h1>

          <p className="text-slate-600 text-base leading-relaxed">
            The central learning management platform for students, faculty instructors, and academic administrators. 
            Access course syllabi, download lecture notes, submit assignments, track grading feedback, and consult the AI coursework assistant.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {isAuthenticated ? (
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-xs transition text-sm"
              >
                Enter My Academic Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-xs transition text-sm"
                >
                  Student & Faculty Login
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition text-sm"
                >
                  <BookOpen className="w-4 h-4 text-slate-600" />
                  View Course Directory
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Academic Term Notice Board & Role Access Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Left: Role Access Portals */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-700" />
            Academic Portals & Workflows
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Student Card */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-400 transition shadow-2xs space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Student Portal</h3>
              <ul className="text-xs text-slate-600 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  Enroll in curriculum courses
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  Download weekly slides & reading materials
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  Submit assignments & check grades
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  Ask questions to AI Course Assistant
                </li>
              </ul>
            </div>

            {/* Teacher Card */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-400 transition shadow-2xs space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Faculty & Instructor Portal</h3>
              <ul className="text-xs text-slate-600 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Create courses & structure weekly modules
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Upload lecture documents & resources
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Publish assignment deadlines & criteria
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Grade submissions & give feedback
                </li>
              </ul>
            </div>
          </div>

          {/* AI Feature in Academic Context */}
          <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-blue-600 text-white rounded-lg shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">AI-Powered Course Assistant</h4>
                <p className="text-xs text-slate-600 mt-0.5 max-w-lg">
                  Integrated with Google Gemini to answer students' technical questions, explain difficult concepts from course materials, and assist with coding assignments.
                </p>
              </div>
            </div>
            <Link
              to="/courses"
              className="px-4 py-2 bg-white hover:bg-slate-100 text-blue-700 border border-blue-300 font-semibold text-xs rounded-lg shadow-2xs shrink-0 transition"
            >
              Explore Courses
            </Link>
          </div>
        </div>

        {/* Right: Academic Notice Board & Timeline */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-600" />
            Academic Notices
          </h2>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-2xs">
            <div className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">Registrar</span>
                <span>Term Week 1</span>
              </div>
              <h4 className="font-semibold text-sm text-slate-900">Course Enrollment Open</h4>
              <p className="text-xs text-slate-600 mt-1">
                Students can enroll in available courses and access preliminary lecture slides.
              </p>
            </div>

            <div className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">Academic Affairs</span>
                <span>Policy</span>
              </div>
              <h4 className="font-semibold text-sm text-slate-900">Assignment Submission Policy</h4>
              <p className="text-xs text-slate-600 mt-1">
                Submissions must adhere to deadline schedules. Supported file types include PDF, ZIP, and DOCX.
              </p>
            </div>

            <div className="pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Semester Schedule: 15 Teaching Weeks</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
