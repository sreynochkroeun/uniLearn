import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, ShieldCheck, Activity, UserPlus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { adminService } from '../../api/adminService';

export const AdminDashboardPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getStats()
      .then((res) => setStats(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Admin Academic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800">
              {t.roleAdmin}
            </span>
            <span className="text-xs text-slate-500">• {t.termLabel}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{t.welcomeUser}: {user?.name}</h1>
        </div>

        <Link
          to="/admin/users"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-2xs transition self-start sm:self-center"
        >
          <UserPlus className="w-4 h-4" />
          {t.adminDirectoryTitle}
        </Link>
      </div>

      {/* Dynamic Statistics Cards */}
      <div className="grid sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-800">
                {stats?.totalUsers ?? '...'}
              </div>
              <div className="text-xs text-slate-500 font-medium">{t.adminTotalAccounts}</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 text-purple-700 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-800">
                {stats?.courseCount ?? '...'}
              </div>
              <div className="text-xs text-slate-500 font-medium">{t.sidebarCurriculumCourses}</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-800">
                {stats?.teacherCount ?? '...'}
              </div>
              <div className="text-xs text-slate-500 font-medium">{t.adminFacultyInstructors}</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-teal-50 text-teal-700 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-emerald-600">Online</div>
              <div className="text-xs text-slate-500 font-medium">{t.portalActive}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Management Shortcuts & Security Policy */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* User Management Quick Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Faculty & Account Provisioning</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Create and manage faculty instructor profiles, oversee student registrations, assign administrative privileges, and toggle account access.
            </p>
          </div>

          <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              {stats?.studentCount ?? 0} Students • {stats?.teacherCount ?? 0} Instructors
            </span>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition"
            >
              Open Directory <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Security & Access Overview */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Security & RBAC Enforcement</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Role-Based Access Control is enforced at both Spring Security API gateways and client navigation guards. Public registration creates Student accounts only.
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Strict Portal Partitioning (Student / Teacher / Admin)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>JWT Stateless Token Authentication (24h lifespan)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>MongoDB Atlas Database with BCrypt Salted Passwords</span>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              Security Active
            </span>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900"
            >
              View University Courses <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
