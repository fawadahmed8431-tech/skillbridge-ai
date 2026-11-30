import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  User, 
  BrainCircuit, 
  Sparkles, 
  Briefcase, 
  GitCompare, 
  ShieldCheck, 
  FileText,
  BookmarkCheck,
  ChevronRight
} from 'lucide-react';

export const Sidebar = ({ currentPage, onNavigate }) => {
  const { user, isStudent, isAdmin } = useAuth();

  const studentNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'recommendations', label: 'AI Matches', icon: Sparkles, badge: 'AI' },
    { id: 'skill-analysis', label: 'Skill Analysis', icon: BrainCircuit },
    { id: 'skill-gap', label: 'Skill Gap & Roadmap', icon: GitCompare },
    { id: 'internships', label: 'Explore Opportunities', icon: Briefcase },
    { id: 'profile', label: 'Student Profile', icon: User },
  ];

  const adminNavItems = [
    { id: 'admin-dashboard', label: 'Admin Console', icon: ShieldCheck },
    { id: 'internships', label: 'Browse Vacancies', icon: Briefcase },
  ];

  const items = isAdmin ? adminNavItems : studentNavItems;

  return (
    <aside className="w-64 shrink-0 hidden lg:block bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4">
      {/* Student Profile Quick Capsule */}
      {isStudent && user && (
        <div className="p-3 mb-4 rounded-2xl bg-gradient-to-br from-blue-50/80 to-purple-50/80 border border-blue-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shadow-blue-500/20">
            {user.full_name ? user.full_name[0].toUpperCase() : 'S'}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-slate-800 truncate">{user.full_name}</h4>
            <p className="text-[11px] text-slate-500 truncate">{user.branch || user.degree}</p>
            <div className="mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] text-emerald-700 font-semibold">Active Student</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation List */}
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
          {isAdmin ? 'Admin Management' : 'Student Navigation'}
        </p>

        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.badge && !isActive && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/80" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* AI Tips Capsule in Sidebar */}
      <div className="mt-8 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>AI Matching Tip</span>
        </div>
        <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
          Upload your latest PDF resume to automatically sync and verify your technical skills against top recruiters.
        </p>
        <button
          onClick={() => onNavigate('profile')}
          className="mt-2.5 text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          Update Skills & Resume &rarr;
        </button>
      </div>
    </aside>
  );
};
