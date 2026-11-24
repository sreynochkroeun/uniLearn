import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Sparkles } from 'lucide-react';

export const AcademicPlaceholderPage = ({
  title,
  category = 'Academic Module',
  icon: Icon,
  description = 'This academic section is currently being provisioned according to university guidelines.',
  actionText = 'Back to Workspace',
  actionTo = '/',
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" /> {actionText}
        </Link>
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
          {category}
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center shadow-2xs space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto border border-blue-100 shadow-2xs">
          {Icon ? <Icon className="w-8 h-8" /> : <Clock className="w-8 h-8" />}
        </div>

        <div className="space-y-2 max-w-lg mx-auto">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 max-w-md mx-auto flex items-start gap-3 text-left">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600">
            <span className="font-bold text-slate-800">Under Active Implementation: </span>
            This workspace module is part of the updated curriculum management suite. Features will be enabled progressively.
          </div>
        </div>

        <div className="pt-2">
          <Link
            to={actionTo}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-2xs transition"
          >
            {actionText}
          </Link>
        </div>
      </div>
    </div>
  );
};
