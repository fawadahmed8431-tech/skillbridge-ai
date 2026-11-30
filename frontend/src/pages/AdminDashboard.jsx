import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  Users, 
  Briefcase, 
  GraduationCap, 
  Plus, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  FileText,
  Search,
  Filter,
  Layers,
  Database
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export const AdminDashboard = ({ onNavigate, onShowToast }) => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs', 'students', 'applications', 'analytics'
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Job Modal state (Add / Edit)
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobFormData, setJobFormData] = useState({
    title: '',
    company: '',
    company_logo: '',
    location: 'Bengaluru, India',
    job_type: 'Internship',
    work_mode: 'Work from Home',
    stipend_or_salary: '₹35,000 / month',
    department: 'Engineering',
    experience_level: 'Students / Freshers',
    description: '',
    eligibility_criteria: '',
    required_skills: '',
    is_demo: false,
    is_active: true,
    deadline: 'Rolling basis'
  });

  const fetchAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [statsRes, studentsRes, jobsRes, appsRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/students', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/jobs', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/applications', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (studentsRes.ok) {
        const sData = await studentsRes.json();
        setStudents(sData.students || []);
      }
      if (jobsRes.ok) {
        const jData = await jobsRes.json();
        setJobs(jData.jobs || []);
      }
      if (appsRes.ok) {
        const aData = await appsRes.json();
        setApplications(aData.applications || []);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  // Open modal for new job
  const handleOpenAddJob = () => {
    setEditingJobId(null);
    setJobFormData({
      title: '',
      company: '',
      company_logo: '',
      location: 'Bengaluru, India',
      job_type: 'Internship',
      work_mode: 'Work from Home',
      stipend_or_salary: '₹35,000 / month',
      department: 'Engineering',
      experience_level: 'Students / Freshers',
      description: '',
      eligibility_criteria: '',
      required_skills: '',
      is_demo: false,
      is_active: true,
      deadline: 'Rolling basis'
    });
    setShowJobModal(true);
  };

  // Open modal for editing job
  const handleOpenEditJob = (job) => {
    setEditingJobId(job.id);
    setJobFormData({
      title: job.title,
      company: job.company,
      company_logo: job.company_logo || '',
      location: job.location,
      job_type: job.job_type,
      work_mode: job.work_mode,
      stipend_or_salary: job.stipend_or_salary,
      department: job.department,
      experience_level: job.experience_level,
      description: job.description,
      eligibility_criteria: job.eligibility_criteria,
      required_skills: Array.isArray(job.required_skills) ? job.required_skills.join(', ') : job.required_skills,
      is_demo: job.is_demo,
      is_active: job.is_active,
      deadline: job.deadline
    });
    setShowJobModal(true);
  };

  // Submit Job Add / Edit
  const handleJobSubmit = async (e) => {
    e.preventDefault();
    const url = editingJobId ? `/api/admin/jobs/${editingJobId}` : '/api/admin/jobs';
    const method = editingJobId ? 'PUT' : 'POST';

    // Parse comma separated skills into list
    const skillsList = jobFormData.required_skills
      .split(',')
      .map(s => s.strip ? s.strip() : s.trim())
      .filter(Boolean);

    const payload = {
      ...jobFormData,
      required_skills: skillsList
    };

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowJobModal(false);
        onShowToast(editingJobId ? 'Opportunity updated successfully!' : 'New job vacancy posted successfully!');
        await fetchAdminData();
      } else {
        const errData = await res.json();
        onShowToast(errData.error || 'Failed to save job.', 'error');
      }
    } catch (err) {
      onShowToast('Server error while saving opportunity.', 'error');
    }
  };

  // Delete Job
  const handleDeleteJob = async (jobId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/jobs/${jobId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        onShowToast('Opportunity deleted.');
        await fetchAdminData();
      } else {
        onShowToast('Failed to delete opportunity.', 'error');
      }
    } catch (err) {
      onShowToast('Error deleting opportunity.', 'error');
    }
  };

  // Update Application Status
  const handleUpdateAppStatus = async (appId, newStatus) => {
    try {
      const res = await fetch(`/api/admin/applications/${appId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        onShowToast(`Application status updated to ${newStatus}`);
        await fetchAdminData();
      } else {
        onShowToast('Failed to update status.', 'error');
      }
    } catch (err) {
      onShowToast('Error updating status.', 'error');
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Loading Administrator Console...</p>
        </div>
      </div>
    );
  }

  // Bar chart for top demanded skills in active job market
  const skillLabels = stats?.top_demanded_skills?.map(s => s.skill) || [];
  const skillCounts = stats?.top_demanded_skills?.map(s => s.count) || [];
  const barChartData = {
    labels: skillLabels,
    datasets: [
      {
        label: 'Job Vacancies Requiring Skill',
        data: skillCounts,
        backgroundColor: 'rgba(124, 58, 237, 0.85)',
        borderRadius: 8,
      }
    ]
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-purple-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold mb-3 border border-white/20">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>Placement & Opportunity Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Administrator Dashboard
          </h1>
          <p className="text-purple-200 text-xs sm:text-sm mt-1 max-w-xl">
            Manage live and demo opportunities, inspect registered student talent profiles, and process student applications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-white/10 rounded-2xl border border-white/20 text-xs">
            <span className="block text-[10px] text-purple-200 uppercase font-bold">Database Engine</span>
            <span className="font-extrabold text-white flex items-center gap-1 mt-0.5">
              <Database className="w-3.5 h-3.5 text-amber-300" />
              {stats?.database_engine || 'MySQL'}
            </span>
          </div>
          <button
            onClick={handleOpenAddJob}
            className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-slate-900 bg-white hover:bg-slate-100 shadow-md transition-all flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4 text-purple-600" />
            Post New Vacancy
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold">Registered Students</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{stats?.total_students || 0}</h3>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Active Profiles</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold">Active Internships</p>
          <h3 className="text-2xl font-black text-purple-700 mt-1">{stats?.total_internships || 0}</h3>
          <p className="text-[11px] text-purple-600 font-semibold mt-1">For Students</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold">Full-Time Jobs</p>
          <h3 className="text-2xl font-black text-blue-700 mt-1">{stats?.total_jobs || 0}</h3>
          <p className="text-[11px] text-blue-600 font-semibold mt-1">Graduate Openings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold">Total Applications</p>
          <h3 className="text-2xl font-black text-emerald-700 mt-1">{stats?.total_applications || 0}</h3>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Submitted by Students</p>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${activeTab === 'jobs' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          Manage Vacancies ({jobs.length})
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${activeTab === 'students' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          Registered Students ({students.length})
        </button>

        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${activeTab === 'applications' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          Student Applications ({applications.length})
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${activeTab === 'analytics' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          Skill Market Analytics
        </button>
      </div>

      {/* TAB 1: MANAGE VACANCIES */}
      {activeTab === 'jobs' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-5 flex items-center justify-between border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">All Opportunities ({jobs.length})</h2>
              <p className="text-xs text-slate-500">Edit requirements or toggle Demo vs Verified Live status</p>
            </div>
            <button
              onClick={handleOpenAddJob}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Opportunity
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Title & Company</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Stipend/Salary</th>
                  <th className="py-3 px-4">Required Skills</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{j.title}</p>
                      <p className="text-slate-500 text-[11px]">{j.company}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                        {j.job_type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{j.location}</td>
                    <td className="py-3 px-4 font-semibold text-slate-700">{j.stipend_or_salary}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {j.required_skills?.slice(0, 3).map((sk, idx) => (
                          <span key={idx} className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">
                            {sk}
                          </span>
                        ))}
                        {j.required_skills?.length > 3 && (
                          <span className="text-[10px] text-slate-400">+{j.required_skills.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {j.is_demo ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          Demo
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Live
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEditJob(j)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Job"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteJob(j.id, j.title)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Job"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REGISTERED STUDENTS */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Student Directory ({students.length})</h2>
            <p className="text-xs text-slate-500">Student academic profiles, possessed skills, and resumes</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">College</th>
                  <th className="py-3 px-4">Degree & Branch</th>
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4">Total Skills</th>
                  <th className="py-3 px-4">Resume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{s.full_name}</p>
                      <p className="text-slate-500 text-[11px]">{s.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{s.college_name}</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="font-semibold">{s.degree}</span> &bull; {s.branch}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{s.year_of_study}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                        {s.skills?.length || 0} Skills
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {s.has_resume ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Uploaded
                        </span>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: APPLICATIONS MANAGEMENT */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Student Applications ({applications.length})</h2>
            <p className="text-xs text-slate-500">Review candidate match scores and update application status</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">College</th>
                  <th className="py-3 px-4">Opportunity</th>
                  <th className="py-3 px-4">AI Match Score</th>
                  <th className="py-3 px-4">Applied Date</th>
                  <th className="py-3 px-4">Current Status</th>
                  <th className="py-3 px-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{app.student_name}</p>
                        <p className="text-slate-500 text-[11px]">{app.student_email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{app.student_college}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{app.job_title}</p>
                        <p className="text-slate-500 text-[11px]">{app.company}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-black text-blue-600 text-sm">{app.match_score}%</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                          className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-500 font-semibold"
                        >
                          <option value="Applied">Applied</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Interview Scheduled">Interview Scheduled</option>
                          <option value="Selected">Selected</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: MARKET ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">In-Demand Tech Skills Across Vacancies</h2>
              <p className="text-xs text-slate-500">Frequency of technical skills demanded in current market postings</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              Aggregated Market Data
            </span>
          </div>

          <div className="h-80 w-full pt-4">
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
      )}

      {/* Add / Edit Job Modal */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingJobId ? 'Edit Opportunity Details' : 'Post New Opportunity'}
              </h3>
              <button
                onClick={() => setShowJobModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleJobSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Opportunity Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SDE Intern"
                    value={jobFormData.title}
                    onChange={(e) => setJobFormData({ ...jobFormData, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hiring Company *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Microsoft"
                    value={jobFormData.company}
                    onChange={(e) => setJobFormData({ ...jobFormData, company: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Job Type</label>
                  <select
                    value={jobFormData.job_type}
                    onChange={(e) => setJobFormData({ ...jobFormData, job_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time Job</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Work Mode</label>
                  <select
                    value={jobFormData.work_mode}
                    onChange={(e) => setJobFormData({ ...jobFormData, work_mode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Work from Home">Work from Home / Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stipend or Salary</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹50,000 / month"
                    value={jobFormData.stipend_or_salary}
                    onChange={(e) => setJobFormData({ ...jobFormData, stipend_or_salary: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru, India"
                    value={jobFormData.location}
                    onChange={(e) => setJobFormData({ ...jobFormData, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Cloud & AI"
                    value={jobFormData.department}
                    onChange={(e) => setJobFormData({ ...jobFormData, department: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Required Skills (Comma-separated) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Python, SQL, React, HTML, Machine Learning"
                  value={jobFormData.required_skills}
                  onChange={(e) => setJobFormData({ ...jobFormData, required_skills: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                />
                <span className="text-[10px] text-slate-400">Used for exact matching & TF-IDF vectors</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Job Description *</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Detailed responsibilities, tech stacks, and team overview..."
                  value={jobFormData.description}
                  onChange={(e) => setJobFormData({ ...jobFormData, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Eligibility Criteria *</label>
                <textarea
                  rows="2"
                  required
                  placeholder="e.g. Pursuing B.Tech/BCA/MCA. Graduating in 2026 or 2027..."
                  value={jobFormData.eligibility_criteria}
                  onChange={(e) => setJobFormData({ ...jobFormData, eligibility_criteria: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={jobFormData.is_demo}
                    onChange={(e) => setJobFormData({ ...jobFormData, is_demo: e.target.checked })}
                    className="rounded accent-purple-600"
                  />
                  <span>Mark as Demo Opportunity</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={jobFormData.is_active}
                    onChange={(e) => setJobFormData({ ...jobFormData, is_active: e.target.checked })}
                    className="rounded accent-purple-600"
                  />
                  <span>Active Vacancy</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowJobModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md shadow-purple-500/20"
                >
                  {editingJobId ? 'Save Changes' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
