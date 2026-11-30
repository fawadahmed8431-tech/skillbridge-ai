import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Briefcase, 
  Search, 
  MapPin, 
  Clock, 
  DollarSign, 
  Filter, 
  BadgeCheck, 
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { JobCard } from '../components/JobCard';

export const InternshipListings = ({ onNavigate, onSelectJobForGap, onApplyJob }) => {
  const { user, token, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const params = new URLSearchParams();
      if (jobType !== 'All') params.append('job_type', jobType);
      if (workMode !== 'All') params.append('work_mode', workMode);
      if (locationFilter) params.append('location', locationFilter);
      if (search) params.append('search', search);
      if (selectedSkill) params.append('skill', selectedSkill);

      const res = await fetch(`/api/jobs?${params.toString()}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [token, jobType, workMode, locationFilter, selectedSkill]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const popularSkills = ['Python', 'React', 'SQL', 'Machine Learning', 'Java', 'Docker', 'AWS', 'Git'];

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto w-full">
      
      {/* Title & Tagline Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Explore Opportunities
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Live & Verified Engineering Openings
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Internships & Full-Time Job Vacancies
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
              Browse top engineering roles with transparent stipends, eligibility criteria, and skill overlap compatibility.
            </p>
          </div>

          {!isAuthenticated && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
              <p className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                Want AI Compatibility Scores?
              </p>
              <p className="mt-1 text-slate-600">Sign in to see exactly how well your skills match each role!</p>
              <button
                onClick={() => onNavigate('login')}
                className="mt-2.5 font-bold text-blue-700 underline text-xs"
              >
                Sign In Now &rarr;
              </button>
            </div>
          )}
        </div>

        {/* Skill Quick Filter Badges */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500">Filter by Skill:</span>
          <button
            onClick={() => setSelectedSkill('')}
            className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${!selectedSkill ? 'bg-blue-600 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            All Skills
          </button>
          {popularSkills.map((sk) => (
            <button
              key={sk}
              onClick={() => setSelectedSkill(sk === selectedSkill ? '' : sk)}
              className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${selectedSkill === sk ? 'bg-blue-600 text-white font-bold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {sk}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          
          {/* Keyword Search */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by job title, company, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs sm:text-sm pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Job Type Filter */}
          <div>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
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
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Work Modes</option>
              <option value="Work from Home">Work from Home / Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

        </form>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>Showing {jobs.length} opportunities</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-emerald-700 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Verified Live Vacancies
            </span>
            <span className="flex items-center gap-1 text-amber-700 font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Demo Opportunities
            </span>
          </div>
        </div>
      </div>

      {/* Opportunities Grid */}
      {loading ? (
        <div className="p-12 text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-semibold text-slate-500">Loading verified vacancies...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No vacancies match your criteria</h3>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing filters or search for another technology stack.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setJobType('All');
              setWorkMode('All');
              setSelectedSkill('');
            }}
            className="mt-4 px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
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
