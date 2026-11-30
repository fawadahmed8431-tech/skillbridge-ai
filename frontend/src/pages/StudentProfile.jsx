import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Building, 
  GraduationCap, 
  FileText, 
  Plus, 
  Trash2, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  ExternalLink,
  BookOpen,
  FolderGit2,
  Award,
  Layers
} from 'lucide-react';

export const StudentProfile = ({ onNavigate, onShowToast }) => {
  const { user, token, refreshProfile } = useAuth();
  
  // Basic info state
  const [basicInfo, setBasicInfo] = useState({
    full_name: '',
    college_name: '',
    degree: 'B.Tech',
    branch: 'Computer Science & Engineering',
    year_of_study: '3rd Year',
    bio: '',
    career_interests: ''
  });

  // Skills state
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillProf, setNewSkillProf] = useState('Intermediate');
  const [newSkillCat, setNewSkillCat] = useState('Technical');

  // Projects state
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    technologies_used: '',
    project_url: ''
  });

  // Certifications state
  const [showCertModal, setShowCertModal] = useState(false);
  const [certForm, setCertForm] = useState({
    name: '',
    issuing_organization: '',
    issue_date: '2025',
    credential_url: ''
  });

  // Resume upload state
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadMessage, setUploadMessage] = useState(null);
  const [savingBasic, setSavingBasic] = useState(false);

  useEffect(() => {
    if (user) {
      setBasicInfo({
        full_name: user.full_name || '',
        college_name: user.college_name || '',
        degree: user.degree || 'B.Tech',
        branch: user.branch || 'Computer Science & Engineering',
        year_of_study: user.year_of_study || '3rd Year',
        bio: user.bio || '',
        career_interests: user.career_interests || ''
      });
    }
  }, [user]);

  // Handle saving basic details
  const handleSaveBasic = async (e) => {
    e.preventDefault();
    setSavingBasic(true);
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(basicInfo)
      });
      if (res.ok) {
        await refreshProfile();
        onShowToast('Profile information updated successfully!');
      } else {
        onShowToast('Failed to update profile.', 'error');
      }
    } catch (err) {
      onShowToast('Server error while saving profile.', 'error');
    } finally {
      setSavingBasic(false);
    }
  };

  // Handle adding skill
  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    try {
      const res = await fetch('/api/student/skills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          skill_name: newSkillName.trim(),
          proficiency: newSkillProf,
          category: newSkillCat
        })
      });
      if (res.ok) {
        setNewSkillName('');
        await refreshProfile();
        onShowToast(`Added skill: ${newSkillName.trim()}`);
      }
    } catch (err) {
      onShowToast('Error adding skill.', 'error');
    }
  };

  // Handle removing skill
  const handleDeleteSkill = async (skillId) => {
    try {
      const res = await fetch(`/api/student/skills/${skillId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await refreshProfile();
        onShowToast('Skill removed.');
      }
    } catch (err) {
      onShowToast('Error deleting skill.', 'error');
    }
  };

  // Handle adding project
  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.description) return;

    try {
      const res = await fetch('/api/student/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(projectForm)
      });
      if (res.ok) {
        setShowProjectModal(false);
        setProjectForm({ title: '', description: '', technologies_used: '', project_url: '' });
        await refreshProfile();
        onShowToast('Project added to portfolio!');
      }
    } catch (err) {
      onShowToast('Failed to add project.', 'error');
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      const res = await fetch(`/api/student/projects/${projectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await refreshProfile();
        onShowToast('Project deleted.');
      }
    } catch (err) {
      onShowToast('Failed to delete project.', 'error');
    }
  };

  // Handle adding certification
  const handleAddCert = async (e) => {
    e.preventDefault();
    if (!certForm.name || !certForm.issuing_organization) return;

    try {
      const res = await fetch('/api/student/certifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(certForm)
      });
      if (res.ok) {
        setShowCertModal(false);
        setCertForm({ name: '', issuing_organization: '', issue_date: '2025', credential_url: '' });
        await refreshProfile();
        onShowToast('Certification recorded!');
      }
    } catch (err) {
      onShowToast('Failed to add certification.', 'error');
    }
  };

  const handleDeleteCert = async (certId) => {
    try {
      const res = await fetch(`/api/student/certifications/${certId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        await refreshProfile();
        onShowToast('Certification removed.');
      }
    } catch (err) {
      onShowToast('Failed to delete certification.', 'error');
    }
  };

  // Handle Resume Upload
  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;

    const formData = new FormData();
    formData.append('resume', resumeFile);

    setUploadingResume(true);
    setUploadMessage(null);

    try {
      const res = await fetch('/api/student/resume/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setUploadMessage({
          type: 'success',
          text: `Resume processed successfully! AI detected ${data.extracted_skills?.length || 0} skills and synced ${data.added_skills_count || 0} new skills into your profile.`
        });
        await refreshProfile();
        onShowToast('Resume uploaded and parsed with AI!');
      } else {
        setUploadMessage({ type: 'error', text: data.error || 'Upload failed.' });
      }
    } catch (err) {
      setUploadMessage({ type: 'error', text: 'Error uploading resume file.' });
    } finally {
      setUploadingResume(false);
    }
  };

  const skillsList = user?.skills || [];
  const projectsList = user?.projects || [];
  const certsList = user?.certifications || [];

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto w-full">
      
      {/* Title Banner */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Student Profile & Career Assets
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Keep your skills, projects, and resume updated so our AI matching engine provides the highest accuracy recommendations.
        </p>
      </div>

      {/* Grid: Left Column (Personal/College info), Right Column (Resume Upload) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Basic Information Form */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
            <User className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Personal & Academic Details</h2>
          </div>

          <form onSubmit={handleSaveBasic} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={basicInfo.full_name}
                  onChange={(e) => setBasicInfo({ ...basicInfo, full_name: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email (Registered)</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">College / University Name</label>
              <input
                type="text"
                required
                value={basicInfo.college_name}
                onChange={(e) => setBasicInfo({ ...basicInfo, college_name: e.target.value })}
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Degree</label>
                <select
                  value={basicInfo.degree}
                  onChange={(e) => setBasicInfo({ ...basicInfo, degree: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="B.Tech">B.Tech</option>
                  <option value="B.E.">B.E.</option>
                  <option value="BCA">BCA</option>
                  <option value="MCA">MCA</option>
                  <option value="M.Tech">M.Tech</option>
                  <option value="B.Sc CS">B.Sc CS</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Branch</label>
                <select
                  value={basicInfo.branch}
                  onChange={(e) => setBasicInfo({ ...basicInfo, branch: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Computer Science & Engineering">CSE</option>
                  <option value="Information Technology">IT</option>
                  <option value="AI & Data Science">AI & DS</option>
                  <option value="Electronics & Communication">ECE</option>
                  <option value="Electrical Engineering">EEE</option>
                  <option value="Mechanical Engineering">Mech</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Year of Study</label>
                <select
                  value={basicInfo.year_of_study}
                  onChange={(e) => setBasicInfo({ ...basicInfo, year_of_study: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Graduate">Graduate</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Career Interests</label>
              <input
                type="text"
                value={basicInfo.career_interests}
                onChange={(e) => setBasicInfo({ ...basicInfo, career_interests: e.target.value })}
                placeholder="e.g. Full Stack Web Development, Machine Learning, Cloud DevOps"
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bio / Profile Summary</label>
              <textarea
                rows="3"
                value={basicInfo.bio}
                onChange={(e) => setBasicInfo({ ...basicInfo, bio: e.target.value })}
                placeholder="Describe your passion, technical interests, and career aspirations..."
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={savingBasic}
              className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              {savingBasic ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* AI Resume Upload & Parser Capsule */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-bold text-slate-900">AI Resume Parser</h2>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Upload your PDF resume. Our NLP pipeline will extract text, detect 300+ technical skills, and auto-populate your verified skills.
            </p>

            {user?.resume_filename ? (
              <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Resume on file</span>
                </div>
                <p className="text-[11px] text-emerald-700 mt-1 truncate">
                  {user.resume_filename}
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <a
                    href="/api/student/resume/download"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-bold text-emerald-800 hover:underline flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Download PDF
                  </a>
                </div>
              </div>
            ) : (
              <div className="mb-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                No resume uploaded yet. Upload a PDF below to boost your match scores!
              </div>
            )}

            {uploadMessage && (
              <div className={`mb-4 p-3 rounded-xl text-xs flex items-center gap-2 ${uploadMessage.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'}`}>
                {uploadMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{uploadMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleResumeUpload} className="space-y-3">
              <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-4 text-center cursor-pointer transition-colors">
                <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-1" />
                <label className="block text-xs font-semibold text-slate-700 cursor-pointer">
                  {resumeFile ? resumeFile.name : 'Choose PDF Resume'}
                  <input
                    type="file"
                    accept=".pdf,.txt,.docx"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>
                <span className="text-[10px] text-slate-400">PDF up to 16MB</span>
              </div>

              <button
                type="submit"
                disabled={!resumeFile || uploadingResume}
                className="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-md shadow-purple-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {uploadingResume ? 'Analyzing Resume...' : 'Upload & Run AI Skill Extraction'}
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
              Verified skills gain high recruiter prioritization
            </span>
          </div>
        </div>

      </div>

      {/* Skills Management Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Skills & Technical Proficiencies ({skillsList.length})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Programming languages, frameworks, databases, and core software skills.
            </p>
          </div>

          {/* Add Skill Form */}
          <form onSubmit={handleAddSkill} className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="e.g. Docker, TypeScript"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              className="text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
            />
            <select
              value={newSkillProf}
              onChange={(e) => setNewSkillProf(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <select
              value={newSkillCat}
              onChange={(e) => setNewSkillCat(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Programming Language">Language</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="AI & Data">AI/Data</option>
              <option value="DevOps & Tools">DevOps</option>
              <option value="Core & Soft Skills">Soft Skill</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Skill
            </button>
          </form>
        </div>

        {/* Skills Tag Pills Grid */}
        {skillsList.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            No skills added yet. Type a skill above or upload your resume to extract skills automatically.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {skillsList.map((skill) => (
              <div
                key={skill.id}
                className="group flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/50 transition-all"
              >
                <div>
                  <span className="text-xs font-bold text-slate-800">{skill.skill_name}</span>
                  <span className="ml-1.5 text-[10px] font-semibold text-slate-500 px-1.5 py-0.5 rounded bg-white border border-slate-200">
                    {skill.proficiency}
                  </span>
                </div>
                {skill.verified_by_resume && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" title="Verified by Resume" />
                )}
                <button
                  onClick={() => handleDeleteSkill(skill.id)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors"
                  title="Remove Skill"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Projects Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Academic & Portfolio Projects ({projectsList.length})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Highlight capstone projects, hackathon prototypes, or web apps.
            </p>
          </div>
          <button
            onClick={() => setShowProjectModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project
          </button>
        </div>

        {projectsList.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No projects listed yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectsList.map((proj) => (
              <div key={proj.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 relative group">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{proj.title}</h3>
                  <button
                    onClick={() => handleDeleteProject(proj.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{proj.description}</p>
                {proj.technologies_used && (
                  <p className="text-[11px] text-indigo-600 font-semibold mt-2">
                    Stack: {proj.technologies_used}
                  </p>
                )}
                {proj.project_url && (
                  <a
                    href={proj.project_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline mt-2"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Repository / Demo
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certifications Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Certifications & Coursework ({certsList.length})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Coursera, AWS, Google Cloud, Meta, or University credentials.
            </p>
          </div>
          <button
            onClick={() => setShowCertModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 flex items-center gap-1 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Certification
          </button>
        </div>

        {certsList.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No certifications added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certsList.map((cert) => (
              <div key={cert.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{cert.name}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{cert.issuing_organization} &bull; {cert.issue_date}</p>
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-600 hover:underline mt-2"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Verify Credential
                    </a>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteCert(cert.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add Portfolio Project</h3>
            <form onSubmit={handleAddProject} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Task Queue"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Briefly describe the problem solved and architecture..."
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Technologies Used</label>
                <input
                  type="text"
                  placeholder="e.g. Python, Redis, React, Docker"
                  value={projectForm.technologies_used}
                  onChange={(e) => setProjectForm({ ...projectForm, technologies_used: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">GitHub / Demo URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={projectForm.project_url}
                  onChange={(e) => setProjectForm({ ...projectForm, project_url: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Certification Modal */}
      {showCertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add Certification</h3>
            <form onSubmit={handleAddCert} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Certificate Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Certified Solutions Architect"
                  value={certForm.name}
                  onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Organization *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amazon Web Services / Coursera"
                  value={certForm.issuing_organization}
                  onChange={(e) => setCertForm({ ...certForm, issuing_organization: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Year / Date</label>
                <input
                  type="text"
                  placeholder="2025"
                  value={certForm.issue_date}
                  onChange={(e) => setCertForm({ ...certForm, issue_date: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Verification URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={certForm.credential_url}
                  onChange={(e) => setCertForm({ ...certForm, credential_url: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCertModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm"
                >
                  Save Certification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
