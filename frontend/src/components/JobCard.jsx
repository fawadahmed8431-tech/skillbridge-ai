import React from 'react';
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  GitCompare,
  BadgeCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const JobCard = ({ job, match, onApply, onAnalyzeGap, onNavigate }) => {
  const { isAuthenticated, isStudent } = useAuth();
  
  // Use match from props if supplied, or job.match_score
  const matchScore = match?.match_score ?? job?.match_score;
  const matchedSkills = match?.matched_skills ?? job?.matched_skills ?? [];
  const missingSkills = match?.missing_skills ?? job?.missing_skills ?? [];
  const reasons = match?.reasons ?? [];
  const isApplied = Boolean(job.application_status);

  // Match score color mapping
  const getBadgeColor = (score) => {
    if (score >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (score >= 50) return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const getScoreRingColor = (score) => {
    if (score >= 75) return 'text-emerald-500';
    if (score >= 50) return 'text-blue-500';
    return 'text-amber-500';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between group">
      <div>
        {/* Header Row: Company Monogram, Title, Match Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-lg shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
              {job.company_logo ? (
                <img 
                  src={job.company_logo} 
                  alt={job.company} 
                  className="w-full h-full object-contain p-2"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerText = job.company[0].toUpperCase();
                  }}
                />
              ) : (
                job.company[0].toUpperCase()
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-500">{job.company}</span>
                {job.is_demo ? (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    Demo Opportunity
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <BadgeCheck className="w-3 h-3 text-emerald-600" />
                    Verified Live
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors mt-0.5">
                {job.title}
              </h3>
            </div>
          </div>

          {/* AI Match Gauge Pill */}
          {matchScore !== undefined && matchScore !== null && (
            <div className={`px-2.5 py-1.5 rounded-xl border flex flex-col items-end shrink-0 ${getBadgeColor(matchScore)}`}>
              <div className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-xs font-black">{matchScore}%</span>
              </div>
              <span className="text-[9px] font-semibold uppercase tracking-wider -mt-0.5 opacity-80">
                Match
              </span>
            </div>
          )}
        </div>

        {/* Metadata row: Location, Stipend, Work mode */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100 font-semibold text-slate-700">
            <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
            {job.stipend_or_salary}
          </span>
          <span className="inline-flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {job.work_mode}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-purple-50 text-purple-700 font-medium text-[11px]">
            {job.job_type}
          </span>
        </div>

        {/* Description snippet */}
        <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {job.description}
        </p>

        {/* Skills breakdown */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-2">
          {/* Matched skills */}
          {matchedSkills.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 mr-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Matched:
              </span>
              {matchedSkills.map((s, i) => (
                <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                  {s}
                </span>
              ))}
            </div>
          )}

          {/* Missing skills */}
          {missingSkills.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1 mr-1">
                <AlertCircle className="w-3 h-3 text-amber-500" />
                Missing:
              </span>
              {missingSkills.map((s, i) => (
                <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                  {s}
                </span>
              ))}
            </div>
          )}

          {/* AI Reason explanation */}
          {reasons.length > 0 && (
            <p className="text-[11px] text-slate-500 italic bg-blue-50/50 p-2 rounded-lg border border-blue-100/60 flex items-start gap-1.5 mt-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
              <span>{reasons[0]}</span>
            </p>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          onClick={() => onAnalyzeGap(job.id)}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
        >
          <GitCompare className="w-3.5 h-3.5" />
          Skill Gap Analysis
        </button>

        {isApplied ? (
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {job.application_status}
          </span>
        ) : (
          <button
            onClick={() => {
              if (!isAuthenticated) {
                onNavigate('login');
              } else {
                onApply(job);
              }
            }}
            className="text-xs font-bold px-4 py-2 rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm shadow-blue-500/20 hover:shadow transition-all flex items-center gap-1"
          >
            Apply Now
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
