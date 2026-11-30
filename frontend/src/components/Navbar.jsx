import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  User, 
  LogOut, 
  LayoutDashboard, 
  Briefcase, 
  BrainCircuit, 
  Menu, 
  X, 
  ShieldCheck,
  GraduationCap
} from 'lucide-react';

export const Navbar = ({ currentPage, onNavigate }) => {
  const { user, isAuthenticated, isStudent, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => handleNav('landing')} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent">
                SkillBridge AI
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                v2.0
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium -mt-1 hidden sm:block">
              Discover Your Skills. Find Your Future.
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-600">
          <button
            onClick={() => handleNav('landing')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${currentPage === 'landing' ? 'text-blue-600 bg-blue-50 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
          >
            Home
          </button>
          
          <button
            onClick={() => handleNav('internships')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${currentPage === 'internships' ? 'text-blue-600 bg-blue-50 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
          >
            Internships & Jobs
          </button>

          {isAuthenticated && isStudent && (
            <>
              <button
                onClick={() => handleNav('dashboard')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${currentPage === 'dashboard' ? 'text-blue-600 bg-blue-50 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
              >
                Dashboard
              </button>
              <button
                onClick={() => handleNav('recommendations')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${currentPage === 'recommendations' ? 'text-blue-600 bg-blue-50 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
              >
                AI Recommendations
              </button>
              <button
                onClick={() => handleNav('skill-analysis')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${currentPage === 'skill-analysis' ? 'text-blue-600 bg-blue-50 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
              >
                Skill Analysis
              </button>
              <button
                onClick={() => handleNav('skill-gap')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${currentPage === 'skill-gap' ? 'text-blue-600 bg-blue-50 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
              >
                Skill Gap
              </button>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <button
              onClick={() => handleNav('admin-dashboard')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${currentPage === 'admin-dashboard' ? 'text-purple-600 bg-purple-50 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
            >
              Admin Portal
            </button>
          )}
        </nav>

        {/* Right Auth Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {isStudent && (
                <button
                  onClick={() => handleNav('profile')}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors text-left"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                    {user?.full_name ? user.full_name[0].toUpperCase() : 'S'}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800 leading-tight">
                      {user?.full_name?.split(' ')[0]}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate max-w-[120px]">
                      {user?.college_name || 'Student'}
                    </p>
                  </div>
                </button>
              )}

              {isAdmin && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </span>
              )}

              <button
                onClick={() => {
                  logout();
                  handleNav('landing');
                }}
                className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNav('login')}
                className="text-sm font-semibold text-slate-700 hover:text-blue-600 px-3 py-2 rounded-lg transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => handleNav('register')}
                className="text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-4 py-2 rounded-xl shadow-sm shadow-blue-500/20 transition-all hover:shadow"
              >
                Student Sign Up
              </button>
              <button
                onClick={() => handleNav('admin-login')}
                className="text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3 py-2 rounded-lg transition-colors ml-1"
              >
                Admin
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2">
          <button
            onClick={() => handleNav('landing')}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Home
          </button>
          <button
            onClick={() => handleNav('internships')}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Internships & Jobs
          </button>

          {isAuthenticated && isStudent && (
            <>
              <button
                onClick={() => handleNav('dashboard')}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Dashboard
              </button>
              <button
                onClick={() => handleNav('recommendations')}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                AI Recommendations
              </button>
              <button
                onClick={() => handleNav('skill-analysis')}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Skill Analysis
              </button>
              <button
                onClick={() => handleNav('skill-gap')}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Skill Gap Analysis
              </button>
              <button
                onClick={() => handleNav('profile')}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                My Profile
              </button>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <button
              onClick={() => handleNav('admin-dashboard')}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-purple-700 hover:bg-purple-50"
            >
              Admin Dashboard
            </button>
          )}

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  logout();
                  handleNav('landing');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleNav('login')}
                  className="w-full py-2 text-center text-sm font-semibold text-slate-700 border border-slate-300 rounded-xl"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNav('register')}
                  className="w-full py-2 text-center text-sm font-semibold text-white bg-blue-600 rounded-xl"
                >
                  Student Sign Up
                </button>
                <button
                  onClick={() => handleNav('admin-login')}
                  className="w-full py-2 text-center text-sm font-semibold text-purple-700 bg-purple-50 rounded-xl"
                >
                  Admin Portal
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
