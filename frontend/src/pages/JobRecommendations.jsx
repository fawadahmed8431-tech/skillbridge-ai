import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Search, 
  Filter, 
  Briefcase, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  SlidersHorizontal,
  BadgeCheck
} from 'lucide-react';
import { JobCard } from '../components/JobCard';

export const JobRecommendations = ({ onNavigate, onSelectJobForGap, onApplyJob }) => {
  const { user, token } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [workModeFilter, setWorkModeFilter] = useState('All');
  const [minMatch, setMinMatch] = useState(0);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!token) return;
      try {
        const res = await fetch('/api/ai/recommendations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setRecommendations(data.recommendations || []);
        }
      } catch (err) {
        console.error('Failed to load AI recommendations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, [token]);

  // Filter recommendations
  const filtered = recommendations.filter(({ job, match }) => {
    const matchesSearch = 
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      job.location.toLowerCase().includes(search.toLowerCase());

    const matchesType = jobTypeFilter === 'All' || job.job_type === jobTypeFilter;
    const matchesMode = workModeFilter === 'All' || job.work_mode === workModeFilter;
    const matchesScore = match.match_score >= minMatch;

    return matchesSearch && matchesType && matchesMode && matchesScore;
  });

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Ranking opportunities with TF-IDF Vectorizer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto w-full">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold mb-3 border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Intelligent Matching Algorithm Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            AI-Recommended Opportunities
          </h1>
          <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-xl">
            Each opportunity is scored by comparing your technical skills, college coursework, and projects with job descriptions using TF-IDF and Cosine Similarity.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center min-w-[130px]">
          <span className="text-3xl font-black text-white">{filtered.length}</span>
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200 mt-0.5">
            Matching Roles
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          
          {/* Keyword Search */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by role, company (e.g. Amazon, React, SDE)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs sm:text-sm pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Job Type Filter */}
          <div>
            <select
              value={jobTypeFilter}
              onChange={(e) => setJobTypeFilter(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Types (Internship & Full-time)</option>
              <option value="Internship">Internship Only</option>
              <option value="Full-time">Full-time Job Only</option>
            </select>
          </div>

          {/* Work Mode Filter */}
          <div>
            <select
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Work Modes</option>
              <option value="Work from Home">Work from Home / Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

        </div>

        {/* Minimum Match Slider */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold">Minimum Compatibility:</span>
            <span className="font-bold text-blue-600">{minMatch}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="90"
            step="10"
            value={minMatch}
            onChange={(e) => setMinMatch(Number(e.target.value))}
            className="w-48 accent-blue-600 cursor-pointer"
          />
        </div>
      </div>

      {/* Recommendations Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No opportunities match these filters</h3>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search keywords, lowering the minimum match percentage, or adding more skills to your profile.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setJobTypeFilter('All');
              setWorkModeFilter('All');
              setMinMatch(0);
            }}
            className="mt-4 px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map(({ job, match }) => (
            <JobCard
              key={job.id}
              job={job}
              match={match}
              onApply={onApplyJob}
              onAnalyzeGap={onSelectJobForGap}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}

    </div>
  );
};
