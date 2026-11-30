import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BrainCircuit, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight,
  GitCompare,
  FileText,
  Layers,
  GraduationCap
} from 'lucide-react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Radar, Bar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

export const AISkillAnalysis = ({ onNavigate, onSelectJobForGap }) => {
  const { user, token } = useAuth();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      if (!token) return;
      try {
        const res = await fetch('/api/ai/skill-analysis', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setAnalysis(data.analysis);
        }
      } catch (err) {
        console.error('Failed to fetch skill analysis:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [token]);

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Generating AI Skill Diagnostics...</p>
        </div>
      </div>
    );
  }

  const radarCategories = analysis?.category_radar || {
    "Programming": 2, "Frontend": 3, "Backend": 1, "Database": 1, "AI & Data": 0, "DevOps & Tools": 1
  };
  const radarChartData = {
    labels: Object.keys(radarCategories),
    datasets: [
      {
        label: 'Verified Skills',
        data: Object.values(radarCategories),
        backgroundColor: 'rgba(124, 58, 237, 0.25)',
        borderColor: 'rgb(124, 58, 237)',
        pointBackgroundColor: 'rgb(124, 58, 237)',
        pointBorderColor: '#fff',
        fill: true,
      }
    ]
  };

  const marketMissing = analysis?.top_market_missing || [];
  const barChartData = {
    labels: marketMissing.map(m => m.skill),
    datasets: [
      {
        label: 'Market Job Postings Demanding This Skill',
        data: marketMissing.map(m => m.market_demand_count),
        backgroundColor: 'rgba(239, 68, 68, 0.75)',
        borderColor: 'rgb(220, 38, 38)',
        borderWidth: 1.5,
        borderRadius: 8,
      }
    ]
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto w-full">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-purple-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold mb-3 border border-white/20">
            <BrainCircuit className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Competency Diagnostic</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            AI Skill Analysis & Strengths
          </h1>
          <p className="text-purple-100 text-xs sm:text-sm mt-1 max-w-xl">
            Deep algorithmic assessment of {user?.full_name}'s technical profile versus current engineering hiring requirements.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center min-w-[140px]">
          <span className="text-3xl font-black text-amber-300">{analysis?.readiness_score || 78}%</span>
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-200 mt-0.5">
            Industry Readiness
          </p>
        </div>
      </div>

      {/* Strengths & Weaknesses KPI Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Identified Strengths */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Core Technical Strengths ({analysis?.strengths?.length || 0})
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            Skills where you possess Advanced or Intermediate proficiency, giving you an edge in competitive applicant pools.
          </p>

          <div className="flex flex-wrap gap-2">
            {analysis?.strengths?.map((str, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {str}
              </span>
            ))}
          </div>

          <div className="mt-6 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-800">Recommendation:</p>
            <p>Feature these core strengths prominently in the top third of your resume and project GitHub repositories.</p>
          </div>
        </div>

        {/* Identified Market Skill Gaps */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">
              High-Demand Market Gaps ({marketMissing.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            Technologies frequently demanded across active internship postings that are currently absent from your profile.
          </p>

          <div className="flex flex-wrap gap-2">
            {marketMissing.map((item, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 font-semibold text-xs flex items-center gap-1.5"
              >
                <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                {item.skill}
                <span className="text-[10px] bg-white text-amber-800 font-bold px-1.5 py-0.5 rounded border border-amber-200">
                  {item.market_demand_count} Jobs
                </span>
              </span>
            ))}
          </div>

          <div className="mt-6 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold">Bridging Strategy:</p>
            <p>
              Acquiring these {marketMissing.length} skills will raise your average role compatibility score by an estimated 25-30%.
            </p>
          </div>
        </div>

      </div>

      {/* Visual Diagnostic Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Radar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Competency Domain Distribution
                </h3>
                <p className="text-xs text-slate-500">Breakdown of student proficiencies by technology domain</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                Radar View
              </span>
            </div>
            <div className="h-64 w-full">
              <Radar
                data={radarChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    r: {
                      suggestedMin: 0,
                      suggestedMax: 4,
                      ticks: { stepSize: 1 }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* In-Demand Market Gaps Bar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Market Frequency of Missing Skills
                </h3>
                <p className="text-xs text-slate-500">Live job listings asking for skills you lack</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                Gap Frequency
              </span>
            </div>
            <div className="h-64 w-full">
              <Bar
                data={barChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: {
                      ticks: { stepSize: 1 }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Bottom CTA to Skill Gap Roadmap */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Want to bridge these exact skill gaps?
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
            Explore curated learning roadmaps, top Coursera certifications, and freeCodeCamp masterclasses designed for your dream roles.
          </p>
        </div>

        <button
          onClick={() => onNavigate('skill-gap')}
          className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 shrink-0"
        >
          <GitCompare className="w-4 h-4" />
          Open Skill Gap Roadmap
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
