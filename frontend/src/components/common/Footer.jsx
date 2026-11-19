import React from 'react';
import { GraduationCap, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto py-6 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded bg-blue-700 flex items-center justify-center text-white">
            <GraduationCap className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-slate-800">uniLearn Academic Portal</span>
          <span className="text-slate-300">|</span>
          <span>University Learning Management System (LMS)</span>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Role-Based Authorization Active
          </span>
          <span>Term: 2025-2026</span>
        </div>
      </div>
    </footer>
  );
};
