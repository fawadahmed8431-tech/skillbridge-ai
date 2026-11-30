import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Briefcase, 
  BrainCircuit, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp, 
  GraduationCap, 
  FileText,
  Clock,
  Building2,
  GitCompare,
  UploadCloud,
  ChevronRight
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Radar } from 'react-chartjs-2';
import { JobCard } from '../components/JobCard';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

export const StudentDashboard = ({ onNavigate, onSelectJobForGap, onApplyJob }) => {
  const { user, token } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!token) return;
      try {
        const [recRes, anaRes, appRes] = await Promise.all([
          fetch('/api/ai/recommendations', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/ai/skill-analysis', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/student/applications', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (recRes.ok) {
          const recData = await recRes.json();
          setRecommendations(recData.recommendations || []);
        }

        if (anaRes.ok) {
          const anaData = await anaRes.json();
          setAnalysis(anaData.analysis || null);
        }

        if (appRes.ok) {
          const appData = await appRes.json();
          setApplications(appData.applications || []);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  const bestMatch = recommendations.length > 0 ? recommendations[0] : null;

  // Chart data: Top 5 Matched Opportunities Bar Chart
  const topMatches = recommendations.slice(0, 5);
  const barChartData = {
    labels: topMatches.map(r => r.job.company),
    datasets: [
      {
        label: 'AI Match Score (%)',
        data: topMatches.map(r => r.match.match_score),
        backgroundColor: 'rgba(59, 130, 246, 0.85)',
        borderColor: 'rgb(37, 99, 235)',
        borderWidth: 1.5,
        borderRadius: 8,
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` Match Compatibility: ${context.parsed.y}%`
        }
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { stepSize: 20 }
      }
    }
  };

  // Chart data: Skill Category Radar Chart
  const radarCategories = analysis?.category_radar || {
    "Programming": 2, "Frontend": 3, "Backend": 1, "Database": 1, "AI & Data": 0, "DevOps & Tools": 1
  };
  const radarChartData = {
    labels: Object.keys(radarCategories),
    datasets: [
      {
        label: 'Skills Count',
        data: Object.values(radarCategories),
        backgroundColor: 'rgba(124, 58, 237, 0.2)',
        borderColor: 'rgb(124, 58, 237)',
        pointBackgroundColor: 'rgb(124, 58, 237)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(124, 58, 237)',
        fill: true,
      }
    ]
  };

  const radarChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      r: {
        angleLines: { color: '#e2e8f0' },
        suggestedMin: 0,
        suggestedMax: 4,
        ticks: { stepSize: 1 }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Calculating AI Compatibility...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold mb-3 border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Matching Engine Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-xl">
            {user?.degree} in {user?.branch} &bull; {user?.college_name}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={() => onNavigate('profile')}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white text-blue-700 hover:bg-blue-50 shadow-md transition-all flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            Edit Profile & Resume
          </button>
          <button
            onClick={() => onNavigate('recommendations')}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            View Matches
          </button>
        </div>
      </div>

      {/* KPI Dashboard Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Skills */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Total Skills</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {analysis?.total_skills || user?.skills?.length || 0}
            </h3>
            <p className="text-[11px] text-emerald-600 font-semibold">Verified on Profile</p>
          </div>
        </div>

        {/* Matched Jobs */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Matched Roles</p>
            <h3 className="text-2xl font-extrabold text-purple-700 mt-0.5">
              {recommendations.length}
            </h3>
            <p className="text-[11px] text-purple-600 font-semibold">AI Calculated</p>
          </div>
        </div>

        {/* Best Match Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold">Best Match</p>
            <h3 className="text-2xl font-extrabold text-emerald-700 mt-0.5">
              {bestMatch ? `${bestMatch.match.match_score}%` : 'N/A'}
            </h3>
            <p className="text-[11px] text-slate-500 truncate max-w-[120px]">
              {bestMatch?.job?.company || 'Explore roles'}
            </p>
          </div>
        </div>

        {/* Profile Completion */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 font-semibold">Profile Completion</p>
            <span className="text-xs font-bold text-blue-600">{analysis?.profile_completion || 75}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 mt-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${analysis?.profile_completion || 75}%` }}
            ></div>
          </div>
          <button
            onClick={() => onNavigate('profile')}
            className="text-[11px] font-bold text-blue-600 hover:text-blue-700 text-left mt-2 flex items-center gap-1"
          >
            Enhance profile &rarr;
          </button>
        </div>
      </div>

      {/* Best Matching Opportunity Highlight Card */}
      {bestMatch && (
        <div className="bg-white rounded-3xl border-2 border-blue-500/30 p-6 shadow-md shadow-blue-500/5 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Highest AI Match Recommendation</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {bestMatch.job.title} &bull; <span className="text-blue-600">{bestMatch.job.company}</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {bestMatch.job.location} &bull; {bestMatch.job.stipend_or_salary} &bull; {bestMatch.job.work_mode}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-3xl font-black text-blue-600">{bestMatch.match.match_score}%</span>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Compatibility</p>
              </div>
              <button
                onClick={() => onApplyJob(bestMatch.job)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 transition-all"
              >
                Apply Now
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Matched Skills:
              </span>
              {bestMatch.match.matched_skills.map((s, i) => (
                <span key={i} className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  {s}
                </span>
              ))}
            </div>

            <button
              onClick={() => onSelectJobForGap(bestMatch.job.id)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <GitCompare className="w-3.5 h-3.5" />
              View Missing Skill Gaps & Course Roadmap &rarr;
            </button>
          </div>
        </div>
      )}

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compatibility Bar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Top Opportunities Compatibility
                </h3>
                <p className="text-xs text-slate-500">Calculated via NLP TF-IDF & Skill Overlap</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Live Scoring
              </span>
            </div>
            <div className="h-64 w-full">
              <Bar data={barChartData} options={barChartOptions} />
            </div>
          </div>
        </div>

        {/* Skill Domain Radar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Skill Proficiency Domain Distribution
                </h3>
                <p className="text-xs text-slate-500">Your breadth across major technology stacks</p>
              </div>
              <button
                onClick={() => onNavigate('skill-analysis')}
                className="text-xs font-bold text-purple-600 hover:text-purple-700"
              >
                Deep Analysis &rarr;
              </button>
            </div>
            <div className="h-64 w-full">
              <Radar data={radarChartData} options={radarChartOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Internships Carousel / Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Personalized Job & Internship Matches
            </h3>
            <p className="text-xs text-slate-500">
              Ranked in descending order based on your current technical skill profile
            </p>
          </div>
          <button
            onClick={() => onNavigate('recommendations')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            See All ({recommendations.length}) &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {recommendations.slice(0, 4).map(({ job, match }) => (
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
      </div>

      {/* Applied Opportunities & Recent Activity */}
      {applications.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Your Applied Opportunities ({applications.length})
            </h3>
            <span className="text-xs text-slate-500">Live Status Tracking</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/80 border-y border-slate-100">
                <tr>
                  <th className="py-3 px-4">Opportunity</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Match Score</th>
                  <th className="py-3 px-4">Applied Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{app.job_title}</td>
                    <td className="py-3.5 px-4 text-slate-600">{app.company}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                        {app.job_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-blue-600">{app.match_score}%</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'Recent'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
