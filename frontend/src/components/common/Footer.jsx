import React from 'react';
import { GraduationCap } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-800 tracking-tight">uniLearn</span>
          <span className="text-xs text-slate-500">© {new Date().getFullYear()} University LMS Project</span>
        </div>
        <div className="flex gap-6 text-xs text-slate-500">
          <span>Student Portal</span>
          <span>Instructor Hub</span>
          <span>AI Tutor Enabled</span>
        </div>
      </div>
    </footer>
  );
};
