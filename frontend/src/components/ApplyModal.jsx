import React, { useState } from 'react';
import { X, Send, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ApplyModal = ({ job, onClose, onSuccess }) => {
  const { token, user } = useAuth();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('Please sign in as a student to apply.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/applications/apply/${job.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ notes })
      });

      const data = await res.json();
      if (res.ok) {
        onSuccess(data.message || 'Application submitted successfully!');
        onClose();
      } else {
        setError(data.error || 'Failed to submit application.');
      }
    } catch (err) {
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20">
                {job.job_type}
              </span>
              {job.is_demo ? (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-400/30 text-amber-100 border border-amber-300/30">
                  Demo Vacancy
                </span>
              ) : (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-400/30 text-emerald-100 border border-emerald-300/30">
                  Verified Live
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold">{job.title}</h3>
            <p className="text-sm text-blue-100">{job.company} &bull; {job.location}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Student Profile Snapshot */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">Applying as:</p>
              <p className="text-sm font-bold text-slate-800">{user?.full_name}</p>
              <p className="text-xs text-slate-500">{user?.college_name}</p>
            </div>
            {job.match_score !== undefined && job.match_score !== null && (
              <div className="text-right">
                <p className="text-xs text-slate-500">AI Compatibility</p>
                <span className="text-lg font-black text-blue-600">{job.match_score}%</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Candidate Note / Statement of Interest (Optional)
            </label>
            <textarea
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Briefly highlight why you are enthusiastic about this role and how your skills align..."
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            ></textarea>
          </div>

          <div className="text-xs text-slate-500 space-y-1">
            <p>&bull; Your technical skills and projects will be automatically shared with the hiring manager.</p>
            {user?.resume_filename ? (
              <p className="text-emerald-600 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Your uploaded resume ({user.resume_filename}) will be attached.
              </p>
            ) : (
              <p className="text-amber-600">
                Tip: You have not uploaded a resume yet. You can upload one in your Profile for higher visibility.
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Submitting...' : 'Confirm Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
