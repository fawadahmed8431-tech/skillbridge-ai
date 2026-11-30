import json
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from database import db

class Student(db.Model):
    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    college_name = db.Column(db.String(180), nullable=False)
    degree = db.Column(db.String(100), default="B.Tech")
    branch = db.Column(db.String(100), default="Computer Science & Engineering")
    year_of_study = db.Column(db.String(50), default="3rd Year")
    bio = db.Column(db.Text, nullable=True)
    career_interests = db.Column(db.String(255), default="Full Stack Web Development, AI/ML")
    resume_filename = db.Column(db.String(255), nullable=True)
    resume_text = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    skills = db.relationship("StudentSkill", backref="student", lazy="dynamic", cascade="all, delete-orphan")
    projects = db.relationship("Project", backref="student", lazy="dynamic", cascade="all, delete-orphan")
    certifications = db.relationship("Certification", backref="student", lazy="dynamic", cascade="all, delete-orphan")
    applications = db.relationship("Application", backref="student", lazy="dynamic", cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self, include_details=False):
        data = {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "college_name": self.college_name,
            "degree": self.degree,
            "branch": self.branch,
            "year_of_study": self.year_of_study,
            "bio": self.bio or "",
            "career_interests": self.career_interests or "",
            "resume_filename": self.resume_filename,
            "has_resume": bool(self.resume_filename),
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
        if include_details:
            data["skills"] = [s.to_dict() for s in self.skills.all()]
            data["projects"] = [p.to_dict() for p in self.projects.all()]
            data["certifications"] = [c.to_dict() for c in self.certifications.all()]
            data["applications_count"] = self.applications.count()
        return data


class Admin(db.Model):
    __tablename__ = "admins"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(80), default="Administrator")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "role": self.role,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class Skill(db.Model):
    __tablename__ = "skills"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False, index=True)
    category = db.Column(db.String(60), default="Technical")
    popularity = db.Column(db.Integer, default=1)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "popularity": self.popularity
        }


class StudentSkill(db.Model):
    __tablename__ = "student_skills"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)
    skill_name = db.Column(db.String(80), nullable=False)
    proficiency = db.Column(db.String(40), default="Intermediate")  # Beginner, Intermediate, Advanced
    category = db.Column(db.String(60), default="Technical")
    verified_by_resume = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "skill_name": self.skill_name,
            "proficiency": self.proficiency,
            "category": self.category,
            "verified_by_resume": self.verified_by_resume
        }


class Job(db.Model):
    __tablename__ = "jobs"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False, index=True)
    company = db.Column(db.String(150), nullable=False, index=True)
    company_logo = db.Column(db.String(255), nullable=True)
    location = db.Column(db.String(100), default="Bengaluru, India")
    job_type = db.Column(db.String(50), default="Internship")  # 'Internship', 'Full-time'
    work_mode = db.Column(db.String(50), default="Work from Home")  # 'Work from Home', 'On-site', 'Hybrid'
    stipend_or_salary = db.Column(db.String(100), default="₹25,000 / month")
    experience_level = db.Column(db.String(80), default="Students / Freshers")
    description = db.Column(db.Text, nullable=False)
    eligibility_criteria = db.Column(db.Text, nullable=False)
    required_skills = db.Column(db.Text, nullable=False)  # JSON or comma-separated list
    department = db.Column(db.String(80), default="Software Engineering")
    is_demo = db.Column(db.Boolean, default=False)  # Clearly distinguish demo opportunities from verified live vacancies
    is_active = db.Column(db.Boolean, default=True)
    deadline = db.Column(db.String(50), default="Rolling basis")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    applications = db.relationship("Application", backref="job", lazy="dynamic", cascade="all, delete-orphan")

    def get_skills_list(self):
        try:
            return json.loads(self.required_skills)
        except Exception:
            return [s.strip() for s in self.required_skills.split(",") if s.strip()]

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "company": self.company,
            "company_logo": self.company_logo or "",
            "location": self.location,
            "job_type": self.job_type,
            "work_mode": self.work_mode,
            "stipend_or_salary": self.stipend_or_salary,
            "experience_level": self.experience_level,
            "description": self.description,
            "eligibility_criteria": self.eligibility_criteria,
            "required_skills": self.get_skills_list(),
            "department": self.department,
            "is_demo": self.is_demo,
            "is_active": self.is_active,
            "deadline": self.deadline,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "applications_count": self.applications.count()
        }


class Project(db.Model):
    __tablename__ = "projects"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=False)
    technologies_used = db.Column(db.String(255), default="")
    project_url = db.Column(db.String(255), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "title": self.title,
            "description": self.description,
            "technologies_used": self.technologies_used,
            "project_url": self.project_url or ""
        }


class Certification(db.Model):
    __tablename__ = "certifications"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)
    name = db.Column(db.String(150), nullable=False)
    issuing_organization = db.Column(db.String(150), nullable=False)
    issue_date = db.Column(db.String(50), default="2025")
    credential_url = db.Column(db.String(255), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "name": self.name,
            "issuing_organization": self.issuing_organization,
            "issue_date": self.issue_date,
            "credential_url": self.credential_url or ""
        }


class Application(db.Model):
    __tablename__ = "applications"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)
    job_id = db.Column(db.Integer, db.ForeignKey("jobs.id"), nullable=False, index=True)
    status = db.Column(db.String(60), default="Applied")  # 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'
    match_score = db.Column(db.Float, default=0.0)
    notes = db.Column(db.Text, nullable=True)
    applied_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "student_name": self.student.full_name if self.student else "",
            "student_email": self.student.email if self.student else "",
            "student_college": self.student.college_name if self.student else "",
            "job_id": self.job_id,
            "job_title": self.job.title if self.job else "",
            "company": self.job.company if self.job else "",
            "job_type": self.job.job_type if self.job else "",
            "location": self.job.location if self.job else "",
            "stipend_or_salary": self.job.stipend_or_salary if self.job else "",
            "status": self.status,
            "match_score": self.match_score,
            "notes": self.notes or "",
            "applied_at": self.applied_at.isoformat() if self.applied_at else None
        }


class LearningResource(db.Model):
    __tablename__ = "learning_resources"

    id = db.Column(db.Integer, primary_key=True)
    skill_name = db.Column(db.String(80), nullable=False, index=True)
    title = db.Column(db.String(180), nullable=False)
    provider = db.Column(db.String(100), default="Coursera")
    url = db.Column(db.String(255), nullable=False)
    duration = db.Column(db.String(60), default="6 Weeks")
    level = db.Column(db.String(40), default="Beginner to Intermediate")
    rating = db.Column(db.Float, default=4.7)
    is_free = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            "id": self.id,
            "skill_name": self.skill_name,
            "title": self.title,
            "provider": self.provider,
            "url": self.url,
            "duration": self.duration,
            "level": self.level,
            "rating": self.rating,
            "is_free": self.is_free
        }
