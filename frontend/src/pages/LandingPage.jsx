import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  BrainCircuit, 
  Briefcase, 
  GraduationCap, 
  FileText, 
  TrendingUp, 
  Search,
  ShieldCheck,
  Building2,
  Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { JobCard } from '../components/JobCard';

export const LandingPage = ({ onNavigate, onSelectJobForGap, onApplyJob }) => {
  const { isAuthenticated, isStudent } = useAuth();
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch('/api/jobs');
        if (res.ok) {
          const data = await res.json();
          setFeaturedJobs(data.jobs.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load featured jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-950 text-white pt-20 pb-28 px-4 sm:px-6 lg:px-8">
        {/* Glow ambient background elements */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-blue-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-10 right-10 w-[400px] h-[300px] bg-purple-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-6xl mx-auto text-center relative z-10">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-blue-200 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
            <span>AI-Powered Career Intelligence for Engineering Students</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight sm:leading-tight">
            Discover Your Skills.{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Find Your Future.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            SkillBridge AI evaluates your programming skills, college projects, certifications, and uploaded resume against real industry requirements using advanced NLP TF-IDF matching and identifies your exact skill gaps.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated && isStudent ? (
              <button
                onClick={() => onNavigate('dashboard')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all flex items-center justify-center gap-2 text-base"
              >
                Go to My Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('register')}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all flex items-center justify-center gap-2 text-base"
                >
                  Create Student Profile
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('login')}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-slate-200 bg-white/10 hover:bg-white/15 border border-white/20 transition-all text-base"
                >
                  Demo Student Sign In
                </button>
              </>
            )}

            <button
              onClick={() => onNavigate('internships')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-slate-300 hover:text-white transition-colors text-base"
            >
              Browse 50+ Vacancies &rarr;
            </button>
          </div>

          {/* Key Value Points */}
          <div className="mt-14 pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-8 text-xs font-medium text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              NLP TF-IDF & Cosine Similarity
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Automatic PDF Resume Skill Extraction
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Actionable Skill Gap Learning Roadmaps
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              MySQL 8.0 Relational Architecture
            </span>
          </div>

        </div>
      </section>

      {/* Numerical Stats Banner */}
      <section className="bg-white border-y border-slate-200 py-10 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-blue-600">96.4%</h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">Skill Match Precision</p>
          </div>
          <div className="p-4">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-purple-600">300+</h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">Verified Tech Ontologies</p>
          </div>
          <div className="p-4">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-indigo-600">50+</h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">Top Tech Opportunities</p>
          </div>
          <div className="p-4">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-800">100%</h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">Transparent AI Reasoning</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-100 text-blue-700">
            System Workflow
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-3">
            How SkillBridge AI Matches You to Careers
          </h2>
          <p className="text-slate-600 mt-2 text-sm">
            From raw resume text to personalized learning recommendations in four intelligent steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-lg mb-4">
              01
            </div>
            <h3 className="text-base font-bold text-slate-900">Student Profile & Resume</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Input your college, degree, skills, and upload your PDF resume. Our NLP engine parses and categorizes your proficiencies automatically.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-lg mb-4">
              02
            </div>
            <h3 className="text-base font-bold text-slate-900">AI Skill Analysis</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              The AI measures your strengths across Frontend, Backend, Databases, Cloud, and Machine Learning, generating a readiness radar chart.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-black text-lg mb-4">
              03
            </div>
            <h3 className="text-base font-bold text-slate-900">TF-IDF Vector Matching</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Every job opening is vectorized against your profile. We compute exact skill overlaps and semantic Cosine Similarity scores.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-lg mb-4">
              04
            </div>
            <h3 className="text-base font-bold text-slate-900">Bridge Gaps & Apply</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              See the exact skills you are missing and curated courses to bridge them. Apply directly to matched roles with a single click.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Opportunities Preview */}
      <section className="py-16 bg-slate-100/70 border-t border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Top Featured Internships & Roles
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Verified live postings from Amazon, Razorpay, Microsoft Research, Swiggy and more.
              </p>
            </div>
            <button
              onClick={() => onNavigate('internships')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-white border border-slate-200 px-4 py-2 rounded-xl hover:shadow-sm transition-all"
            >
              View All Opportunities &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {featuredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onApply={onApplyJob}
                onAnalyzeGap={onSelectJobForGap}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            Ready to Accelerate Your Tech Career?
          </h2>
          <p className="mt-4 text-base text-blue-100 leading-relaxed">
            Join thousands of engineering students who use SkillBridge AI to decode recruiter expectations, target the right internships, and land their dream job.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('register')}
              className="px-8 py-3.5 rounded-xl font-bold text-blue-700 bg-white hover:bg-slate-100 shadow-xl transition-all"
            >
              Sign Up as a Student — Free
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="px-8 py-3.5 rounded-xl font-bold text-white bg-white/20 hover:bg-white/25 border border-white/30 transition-all"
            >
              Log In to Existing Account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
