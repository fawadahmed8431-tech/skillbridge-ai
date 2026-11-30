import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  GitCompare, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  ExternalLink, 
  Clock, 
  Star, 
  TrendingUp, 
  ArrowRight,
  Briefcase,
  Layers,
  Award
} from 'lucide-react';

export const SkillGapAnalysis = ({ selectedJobId, onNavigate, onApplyJob }) => {
  const { user, token } = useAuth();
  const [allJobs, setAllJobs] = useState([]);
  const [currentJobId, setCurrentJobId] = useState(selectedJobId || null);
  const [gapData, setGapData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load all jobs for selector
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch('/api/jobs');
        if (res.ok) {
          const data = await res.json();
          setAllJobs(data.jobs || []);
          if (!currentJobId && data.jobs.length > 0) {
            setCurrentJobId(data.jobs[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load opportunities:', err);
      }
    };
    fetchJobs();
  }, []);

  // Update currentJobId if selectedJobId prop changes
  useEffect(() => {
    if (selectedJobId) {
      setCurrentJobId(selectedJobId);
    }
  }, [selectedJobId]);

  // Load skill gap analysis for selected opportunity
  useEffect(() => {
    const fetchGapAnalysis = async () => {
      if (!token || !currentJobId) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/ai/skill-gap/${currentJobId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setGapData(data);
        }
      } catch (err) {
        console.error('Error fetching skill gap data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGapAnalysis();
  }, [token, currentJobId]);

  if (loading && !gapData) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Calculating Comparative Skill Gap...</p>
        </div>
      </div>
    );
  }

  const job = gapData?.job;
  const match = gapData?.match;
  const resources = gapData?.learning_resources || [];

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto w-full">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-purple-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold mb-3 border border-white/20">
            <GitCompare className="w-3.5 h-3.5 text-amber-300" />
            <span>Targeted Role Upskilling Roadmap</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Skill Gap Analysis & Learning Paths
          </h1>
          <p className="text-indigo-100 text-xs sm:text-sm mt-1 max-w-xl">
            Compare your exact skillset against {job?.title} at {job?.company}. Bridge the missing skills with curated industry courses to maximize selection probability.
          </p>
        </div>

        {/* Opportunity Selector Dropdown */}
        <div className="w-full md:w-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 min-w-[260px]">
          <label className="block text-[11px] font-bold text-indigo-200 mb-1">
            Analyze Specific Opportunity:
          </label>
          <select
            value={currentJobId || ''}
            onChange={(e) => setCurrentJobId(Number(e.target.value))}
            className="w-full text-xs font-semibold text-slate-800 bg-white px-3 py-2 rounded-xl focus:outline-none"
          >
            {allJobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} &bull; {j.company}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Job Capsule & Compatibility Projection */}
      {job && match && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-slate-500">{job.company}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700">
                  {job.job_type}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                  {job.work_mode}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{job.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{job.location} &bull; {job.stipend_or_salary}</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onApplyJob(job)}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 transition-all"
              >
                Apply to this Role
              </button>
            </div>
          </div>

          {/* Compatibility Projection Gauge */}
          <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-blue-50/70 to-indigo-50/70 border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-blue-500/20">
                {match.match_score}%
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Current AI Match Compatibility</p>
                <p className="text-[11px] text-slate-500">
                  Based on {match.matched_skills.length} matched skills out of {job.required_skills.length} required.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-right">
              <div>
                <p className="text-xs font-bold text-emerald-800 flex items-center gap-1 justify-end">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  Projected Score after Upskilling:
                </p>
                <p className="text-[11px] text-emerald-700">
                  Completing the courses below unlocks up to <span className="font-bold">{gapData.projected_score}% compatibility</span>
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-emerald-500/20">
                {gapData.projected_score}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3-Column Comparative Matrix: Possessed vs Required vs Missing */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Column 1: Skills You Possess */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Skills You Possess ({match?.matched_skills.length || 0})
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Your profile skills that directly satisfy this role's prerequisites.
            </p>

            <div className="space-y-2">
              {match?.matched_skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-emerald-900">{skill}</span>
                  <span className="text-[10px] font-semibold text-emerald-700 px-2 py-0.5 rounded-full bg-white border border-emerald-200">
                    Verified
                  </span>
                </div>
              ))}
              {match?.matched_skills.length === 0 && (
                <p className="text-xs text-slate-400">No overlapping skills yet.</p>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-emerald-700 font-medium">
            Satisfies {match?.matched_skills.length} of {job?.required_skills.length} core criteria.
          </div>
        </div>

        {/* Column 2: Required for Job */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
              <Briefcase className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Job Requirements ({job?.required_skills.length || 0})
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Full technology stack required by {job?.company}.
            </p>

            <div className="space-y-2">
              {job?.required_skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-slate-800">{skill}</span>
                  <span className="text-[10px] text-slate-500 px-2 py-0.5 rounded-full bg-white border border-slate-200">
                    Required
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
            Domain: {job?.department || 'Software Engineering'}
          </div>
        </div>

        {/* Column 3: Missing Skills (The Gap!) */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Missing Skill Gaps ({match?.missing_skills.length || 0})
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Technologies you need to learn to satisfy 100% of the job criteria.
            </p>

            <div className="space-y-2">
              {match?.missing_skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-amber-900">{skill}</span>
                  <span className="text-[10px] font-bold text-amber-800 px-2 py-0.5 rounded-full bg-white border border-amber-200">
                    High Priority
                  </span>
                </div>
              ))}
              {match?.missing_skills.length === 0 && (
                <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 text-xs text-center font-bold">
                  Zero skill gaps! You meet all specified requirements.
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-amber-700 font-medium">
            Action: Study recommended courses below.
          </div>
        </div>

      </div>

      {/* Curated Learning Resources Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Curated Upskilling Roadmaps ({resources.length})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Top industry courses and tutorials mapped to your exact missing skills.
            </p>
          </div>
          <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
            Free & Certified
          </span>
        </div>

        {resources.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No missing skills detected for this role!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resources.map((res) => (
              <div
                key={res.id}
                className="p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all bg-slate-50/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                      {res.skill_name}
                    </span>
                    <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {res.rating}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {res.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">{res.provider} &bull; {res.level}</p>

                  <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {res.duration}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                      {res.is_free ? 'Free Course' : 'Certification'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">Verified Curriculum</span>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    Start Learning
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
