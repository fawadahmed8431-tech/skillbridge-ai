import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

export const Footer = ({ onNavigate }) => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <span className="text-sm font-bold bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent">
              SkillBridge AI
            </span>
            <span className="text-xs text-slate-500">
              — Discover Your Skills. Find Your Future.
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-500">
            <button onClick={() => onNavigate('internships')} className="hover:text-blue-600">
              Opportunities
            </button>
            <button onClick={() => onNavigate('admin-login')} className="hover:text-purple-600">
              Admin Portal
            </button>
            <a href="#about" onClick={() => onNavigate('landing')} className="hover:text-blue-600">
              About AI Platform
            </a>
          </div>

          <p className="text-xs text-slate-400">
            &copy; 2026 SkillBridge AI. Built for Final-Year Engineering Excellence.
          </p>
        </div>
      </div>
    </footer>
  );
};
