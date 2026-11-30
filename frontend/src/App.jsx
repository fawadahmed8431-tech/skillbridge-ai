import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { ApplyModal } from './components/ApplyModal';

import { LandingPage } from './pages/LandingPage';
import { StudentRegister } from './pages/StudentRegister';
import { StudentLogin } from './pages/StudentLogin';
import { AdminLogin } from './pages/AdminLogin';
import { StudentDashboard } from './pages/StudentDashboard';
import { StudentProfile } from './pages/StudentProfile';
import { AISkillAnalysis } from './pages/AISkillAnalysis';
import { JobRecommendations } from './pages/JobRecommendations';
import { InternshipListings } from './pages/InternshipListings';
import { SkillGapAnalysis } from './pages/SkillGapAnalysis';
import { AdminDashboard } from './pages/AdminDashboard';

const MainApp = () => {
  const { isAuthenticated, isStudent, isAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState('landing');
  const [selectedJobForGap, setSelectedJobForGap] = useState(null);
  const [jobToApply, setJobToApply] = useState(null);
  
  // Toast state
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast({ message: '', type: 'success' });
    }, 4000);
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectJobForGap = (jobId) => {
    setSelectedJobForGap(jobId);
    if (!isAuthenticated) {
      showToast('Please sign in as a student to view personalized skill gap analysis.', 'info');
      handleNavigate('login');
      return;
    }
    handleNavigate('skill-gap');
  };

  const handleApplyJob = (job) => {
    if (!isAuthenticated) {
      showToast('Please sign in to apply for opportunities.', 'info');
      handleNavigate('login');
      return;
    }
    setJobToApply(job);
  };

  // Determine whether to show Sidebar
  const showSidebar = isAuthenticated && (isStudent || isAdmin) && currentPage !== 'landing';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Top Navbar */}
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      {/* Main Layout Area */}
      <div className="flex-1 flex w-full">
        {/* Responsive Sidebar for authenticated student/admin views */}
        {showSidebar && (
          <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
        )}

        {/* View Switcher Container */}
        <main className="flex-1 flex flex-col min-w-0">
          {currentPage === 'landing' && (
            <LandingPage
              onNavigate={handleNavigate}
              onSelectJobForGap={handleSelectJobForGap}
              onApplyJob={handleApplyJob}
            />
          )}

          {currentPage === 'register' && (
            <StudentRegister
              onNavigate={handleNavigate}
              onShowToast={showToast}
            />
          )}

          {currentPage === 'login' && (
            <StudentLogin
              onNavigate={handleNavigate}
              onShowToast={showToast}
            />
          )}

          {currentPage === 'admin-login' && (
            <AdminLogin
              onNavigate={handleNavigate}
              onShowToast={showToast}
            />
          )}

          {currentPage === 'dashboard' && (
            <StudentDashboard
              onNavigate={handleNavigate}
              onSelectJobForGap={handleSelectJobForGap}
              onApplyJob={handleApplyJob}
            />
          )}

          {currentPage === 'profile' && (
            <StudentProfile
              onNavigate={handleNavigate}
              onShowToast={showToast}
            />
          )}

          {currentPage === 'skill-analysis' && (
            <AISkillAnalysis
              onNavigate={handleNavigate}
              onSelectJobForGap={handleSelectJobForGap}
            />
          )}

          {currentPage === 'recommendations' && (
            <JobRecommendations
              onNavigate={handleNavigate}
              onSelectJobForGap={handleSelectJobForGap}
              onApplyJob={handleApplyJob}
            />
          )}

          {currentPage === 'internships' && (
            <InternshipListings
              onNavigate={handleNavigate}
              onSelectJobForGap={handleSelectJobForGap}
              onApplyJob={handleApplyJob}
            />
          )}

          {currentPage === 'skill-gap' && (
            <SkillGapAnalysis
              selectedJobId={selectedJobForGap}
              onNavigate={handleNavigate}
              onApplyJob={handleApplyJob}
            />
          )}

          {currentPage === 'admin-dashboard' && (
            <AdminDashboard
              onNavigate={handleNavigate}
              onShowToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Global Apply Modal */}
      {jobToApply && (
        <ApplyModal
          job={jobToApply}
          onClose={() => setJobToApply(null)}
          onSuccess={(msg) => showToast(msg, 'success')}
        />
      )}

      {/* Global Toast Alerts */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
