# SkillBridge AI – Student Skill to Internship/Job Matching Platform
> **Tagline:** Discover Your Skills. Find Your Future.  
> **Project Type:** Full-Stack AI-Powered Web Application (Suitable for Final-Year Engineering Capstone Demonstration)

---

## 1. Project Overview

**SkillBridge AI** is an intelligent, modern web platform engineered to solve the persistent disconnect between student academic skillsets and industry hiring expectations. The platform analyzes engineering students' programming competencies, college coursework, personal projects, certifications, and uploaded PDF resumes to calculate personalized compatibility scores against real-world internship and job vacancies.

### Core Objectives:
1. **Intelligent Skill Matching**: Compute multi-factor compatibility percentages using **Natural Language Processing (NLP)**, **TF-IDF Vectorization**, and **Cosine Similarity**.
2. **Automated Resume Parsing**: Extract raw text from PDF resumes, detect 300+ technical skills, and auto-sync them to the student's profile.
3. **Skill Gap Diagnostics**: Identify the exact missing skills a student lacks for any specific role and provide curated learning roadmaps (Coursera, freeCodeCamp, Udemy) with projected match score improvements.
4. **Recruiter & Administrator Control**: Enable college placement officers and recruiters to manage job postings, review applicant match scores, and update candidate statuses.

---

## 2. Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Lucide React Icons |
| **Data Visualization** | Chart.js 4, React-Chartjs-2 (Radar, Bar, Doughnut charts) |
| **Backend API** | Python 3.12, Flask, Flask-CORS, PyJWT, Werkzeug Security |
| **Database** | MySQL 8.0+ / MariaDB (Exclusive Database per project architecture) |
| **Database Driver** | PyMySQL, Cryptography, SQLAlchemy ORM |
| **AI / Machine Learning** | NLP, TF-IDF Term Frequency-Inverse Document Frequency, Cosine Similarity, Jaccard Skill Overlap, PyPDF |
| **Authentication** | JSON Web Token (JWT) based RBAC (Student & Administrator roles) |

---

## 3. Project Directory Structure

```
student-skill/
├── backend/
│   ├── app.py                  # Flask application entrypoint & REST API endpoints
│   ├── config.py               # Environment configuration, database URLs, JWT keys
│   ├── database.py             # Database connector (Exclusive MySQL initialization)
│   ├── models.py               # SQLAlchemy models (Students, Admins, Jobs, Skills, etc.)
│   ├── schema.sql              # Complete MySQL DDL schema with tables and seed data
│   ├── ai_engine.py            # AI Matching Engine: TF-IDF, Cosine Similarity, Gap Analysis
│   ├── resume_parser.py        # PDF extraction & 300+ skill ontology matcher
│   ├── seed_data.py            # Initial seed dataset with real-world companies and jobs
│   ├── setup_database.py       # One-click database init and seed utility
│   ├── test_api.py             # Automated unit and integration test suite
│   ├── uploads/                # Resume upload directory
│   └── requirements.txt        # Python backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx      # Top header with profile preview, auth buttons, navigation
│   │   │   ├── Sidebar.jsx     # Modern sidebar for authenticated dashboard pages
│   │   │   ├── Footer.jsx      # Clean footer with quick links
│   │   │   ├── JobCard.jsx     # Reusable opportunity card with AI match score & tags
│   │   │   ├── ApplyModal.jsx  # Application modal with cover note input
│   │   │   └── Toast.jsx       # Alert notification banners
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Global JWT authentication state management
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx         # 1. Landing Page (Hero, Stats, Workflow, Preview)
│   │   │   ├── StudentRegister.jsx     # 2. Student Registration with college details
│   │   │   ├── StudentLogin.jsx        # 3. Student Login with 1-click demo fill
│   │   │   ├── StudentDashboard.jsx    # 4. Student Dashboard (KPIs, Charts, Matches)
│   │   │   ├── StudentProfile.jsx      # 5. Profile & Skills management + PDF Resume Upload
│   │   │   ├── AISkillAnalysis.jsx     # 6. AI Skill Diagnostic (Strengths, Radar chart)
│   │   │   ├── JobRecommendations.jsx  # 7. AI Recommendations ranked by match score
│   │   │   ├── InternshipListings.jsx  # 8. Internship Vacancies with rich filters
│   │   │   ├── SkillGapAnalysis.jsx    # 9. 3-Column Comparative Matrix & Courses
│   │   │   ├── AdminDashboard.jsx      # 10. Admin Console (Jobs, Students, Applications)
│   │   │   └── AdminLogin.jsx          # Administrator secure sign-in
│   │   ├── App.jsx             # Main Router and layout container
│   │   ├── main.jsx            # React root mount
│   │   └── index.css           # Tailwind CSS imports and custom utility classes
│   ├── package.json            # Node.js dependencies
│   └── vite.config.js          # Vite configuration with API reverse proxy
├── run_backend.bat             # Batch script to launch Flask backend
├── run_frontend.bat            # Batch script to launch React frontend
├── run_all.bat                 # One-click batch script to start both servers
└── README.md                   # Complete documentation
```

---

## 4. AI Matching Algorithm Explanation

The platform employs a hybrid **Multi-Factor AI Scoring Algorithm** that combines exact skill overlaps with semantic context modeling:

$$\text{Final Compatibility Score} = \text{round}\Big(0.65 \times \text{Skill Overlap \%} + 0.35 \times \text{TF-IDF Cosine Similarity \%} + \text{Project Bonus}\Big)$$

1. **Direct Skill Overlap (65% Weight)**:
   - Evaluates intersection between the student's normalized skills and the job's required skills.
   - Normalizes variations (e.g. `React.js` $\rightarrow$ `react`, `NodeJS` $\rightarrow$ `node.js`, `AWS` $\rightarrow$ `aws`).
   - Formula: $\text{Overlap \%} = (\text{Matched Skills} / \text{Job Required Skills}) \times 100$.

2. **NLP TF-IDF & Cosine Similarity (35% Weight)**:
   - Builds composite text documents for both student (skills, degree, branch, bio, project descriptions, resume text) and job (title, department, required skills, eligibility criteria, full description).
   - Computes Term Frequency ($TF$) and Inverse Document Frequency ($IDF$):
     $$TF(t, d) = \frac{\text{count}(t, d)}{\text{total terms in } d}, \quad IDF(t) = \ln\left(\frac{N + 1}{df(t) + 1}\right) + 1$$
   - Calculates the Cosine Similarity angle between vectors:
     $$\text{Cosine Similarity} = \frac{\mathbf{v}_{\text{student}} \cdot \mathbf{v}_{\text{job}}}{\|\mathbf{v}_{\text{student}}\| \|\mathbf{v}_{\text{job}}\|}$$

3. **Contextual Project Bonus (up to 5%)**:
   - Boosts candidates whose project repositories demonstrate hands-on experience in matching tech stacks.

4. **Explainable AI Output**:
   - For every match, the system explicitly states:
     - Exact matched skills.
     - Critical missing skills.
     - Natural language explanation of why the role is recommended.
     - Projected compatibility boost if missing skills are acquired.

---

## 5. MySQL Database Design

The complete MySQL DDL script is located at [`backend/schema.sql`](file:///c:/Users/fawad/OneDrive/Desktop/student-skill/backend/schema.sql).

### Tables & Relationships:
- **`students`**: Stores credentials, college, degree, branch, year, bio, and resume text.
- **`admins`**: Administrator accounts for placement officers.
- **`skills`**: Master taxonomy of 300+ technical, database, frontend, backend, and cloud skills.
- **`student_skills`**: Foreign key to `students(id)` with proficiency level and resume verification status.
- **`jobs`**: Internship and full-time vacancies with required skills (JSON), stipends, location, and `is_demo` tag.
- **`projects`**: Student portfolio projects with technologies used and GitHub links.
- **`certifications`**: Student credentials with issuing organizations and verification URLs.
- **`applications`**: Tracks candidate applications, match score at submission, and recruiter statuses (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`).
- **`learning_resources`**: Curated courses for missing skill bridging (Coursera, Udemy, YouTube, freeCodeCamp).

---

## 6. How to Run Locally

### Prerequisites:
- **Python 3.10+** (Python 3.12 verified)
- **Node.js 18+** & **npm**
- **MySQL Server 8.0+ / MariaDB** running on port `3306` with database `skillbridge_db`

### Option A: One-Click Startup (Windows)
Double-click:
```powershell
run_all.bat
```
This opens two terminal windows:
- Flask Backend running on `http://127.0.0.1:5000`
- React Frontend running on `http://localhost:3000`

---

### Option B: Manual Step-by-Step Launch

#### 1. Setup & Start Backend
```powershell
# Navigate to project root
cd c:\Users\fawad\OneDrive\Desktop\student-skill

# Activate virtual environment
.\venv\Scripts\activate

# Initialize & seed database
python backend\setup_database.py

# Run Flask backend
python backend\app.py
```
Backend will be live at `http://127.0.0.1:5000`.

#### 2. Start Frontend
```powershell
# Open a new terminal and navigate to frontend directory
cd c:\Users\fawad\OneDrive\Desktop\student-skill\frontend

# Start Vite dev server
npm run dev
```
Frontend will be live at `http://localhost:3000`.

---

## 7. Connecting to MySQL (Optional Production Step)

To connect the application to an active MySQL server:
1. Create a database in MySQL:
   ```sql
   CREATE DATABASE skillbridge_db;
   ```
2. Import the provided schema:
   ```powershell
   mysql -u root -p skillbridge_db < backend\schema.sql
   ```
3. Set your database credentials in `backend/.env`:
   ```ini
   USE_MYSQL=true
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=skillbridge_db
   ```
4. Restart `python backend\app.py`. The console will display:
   ```
   [SkillBridge DB] Configured for MySQL Database: 127.0.0.1:3306/skillbridge_db
   ```

---

## 8. Demo Credentials for Testing & Presentation

For testing and demonstration, use the convenient 1-click **"Auto Fill"** button on the sign-in screens:

### Student Account:
- **Email:** `rahul.sharma@example.com`
- **Password:** `password123`
- **College:** National Institute of Technology (NIT)
- **Pre-loaded Skills:** `Python, Java, HTML, CSS, SQL, React, Git, Problem Solving` (Matching the prompt's exact example)

### Administrator Account:
- **Email:** `admin@skillbridge.ai`
- **Password:** `admin123`
- **Role:** Super Administrator

---

## 9. Verification & Automated Test Suite

To verify all REST endpoints, authentication tokens, AI matching calculations, and database models:
```powershell
.\venv\Scripts\python.exe backend/test_api.py
```
Expected output:
```
Ran 6 tests in 0.428s
OK
[AI Test Verified] Matched: ['React', 'Python', 'HTML', 'SQL'] Missing: ['Machine Learning'] Score: 58.9 %
[API Test Verified] Recommendations count: 10
[API Test Verified] Admin Stats: Total students: 1 Vacancies: 10
```

---

## 10. Summary of All 10 Pages Built

1. **Landing Page**: Modern hero section, real-time stats banner, 4-step workflow, featured job previews, and call to action.
2. **Student Registration**: Validated registration with college, degree, branch, year of study, and career interests.
3. **Student Login**: Secure authentication with JWT tokens and 1-click Demo Fill button.
4. **Student Dashboard**: KPI counters, Best Match highlight card, Profile Completion progress bar, Chart.js radar & bar charts, recommended roles, and live application tracking.
5. **Student Profile**: Full personal details editor, interactive skill tag manager with proficiency levels, project portfolio manager, certifications manager, and **PDF Resume Upload & AI Parser**.
6. **AI Skill Analysis**: Strengths identification, in-demand market gaps, readiness score gauge, competency radar chart, and market frequency chart.
7. **Job Recommendations**: Intelligently ranked opportunities using TF-IDF & Cosine Similarity, keyword search, work mode & job type filters, and compatibility threshold sliders.
8. **Internship Listings**: Opportunities categorized by stipend, location, remote/on-site mode, with clear visual tags distinguishing **Verified Live** postings from **Demo Opportunities**.
9. **Skill Gap Analysis**: 3-column comparative view (Possessed vs Required vs Missing), projected compatibility boost calculation, and curated course links.
10. **Admin Dashboard**: Full administrative portal to view registered students, post new vacancies, edit/delete jobs, review student applications, and update candidate hiring statuses.
