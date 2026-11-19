import React from 'react';
import { Search, BookOpen, Clock, User } from 'lucide-react';

export const CourseCatalogPage = () => {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Explore Courses</h1>
        <p className="text-slate-500 text-sm">Discover university courses taught by experienced professors and instructors.</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search courses by title, topic, or instructor..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 transition shadow-2xs"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        </div>
      </div>

      <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
        <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="font-semibold text-slate-700">Course catalog is being prepared</h3>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          Teachers can start publishing courses in Stage 3. Check back soon!
        </p>
      </div>
    </div>
  );
};
