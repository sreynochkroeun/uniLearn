import React from 'react';
import { Users, BookOpen, ShieldCheck, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminDashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Admin Academic Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800">
              Administrator
            </span>
            <span className="text-xs text-slate-500">• Term 2025-2026</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome: {user?.name}</h1>
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-800">Users</div>
              <div className="text-xs text-slate-500">Student & Teacher Accounts</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-800">Courses</div>
              <div className="text-xs text-slate-500">Published & Drafts</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-800">Security</div>
              <div className="text-xs text-slate-500">JWT & RBAC Active</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-emerald-600">Online</div>
              <div className="text-xs text-slate-500">System Status</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
