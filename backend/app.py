import os
import json
import jwt
from datetime import datetime, timezone, timedelta
from functools import wraps
from pathlib import Path
from werkzeug.utils import secure_filename
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

from config import Config
from database import db, init_db
from models import Student, Admin, Skill, StudentSkill, Job, Project, Certification, Application, LearningResource
from seed_data import seed_database
from ai_engine import ai_engine
from resume_parser import extract_text_from_file, parse_resume_content

app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for frontend
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# Initialize Database
init_db(app)

# Ensure database tables exist & seed initial data
with app.app_context():
    db.create_all()
    seed_database()

# ==========================================================
# JWT Auth Utilities & Middleware
# ==========================================================

def get_utc_now():
    return datetime.now(timezone.utc)

def generate_token(user_id, role="student"):
    now = get_utc_now()
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": now + timedelta(days=7),
        "iat": now
    }
    return jwt.encode(payload, app.config["JWT_SECRET_KEY"], algorithm="HS256")

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return jsonify({"error": "Authentication token missing"}), 401

        try:
            data = jwt.decode(token, app.config["JWT_SECRET_KEY"], algorithms=["HS256"])
            current_user_id = data["user_id"]
            current_role = data.get("role", "student")
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired, please log in again"}), 401
        except Exception:
            return jsonify({"error": "Invalid authentication token"}), 401

        return f(current_user_id, current_role, *args, **kwargs)
    return decorated

def student_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return jsonify({"error": "Student authentication required"}), 401

        try:
            data = jwt.decode(token, app.config["JWT_SECRET_KEY"], algorithms=["HS256"])
            if data.get("role") != "student":
                return jsonify({"error": "Access denied: student privilege required"}), 403
            student = db.session.get(Student, data["user_id"])
            if not student:
                return jsonify({"error": "Student account not found"}), 404
        except Exception as e:
            return jsonify({"error": f"Invalid or expired token: {str(e)}"}), 401

        return f(student, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return jsonify({"error": "Admin authentication required"}), 401

        try:
            data = jwt.decode(token, app.config["JWT_SECRET_KEY"], algorithms=["HS256"])
            if data.get("role") != "admin":
                return jsonify({"error": "Access denied: admin privilege required"}), 403
            admin = db.session.get(Admin, data["user_id"])
            if not admin:
                return jsonify({"error": "Admin account not found"}), 404
        except Exception as e:
            return jsonify({"error": f"Invalid or expired token: {str(e)}"}), 401

        return f(admin, *args, **kwargs)
    return decorated

# Optional student loader (returns student if valid token provided, else None)
def get_optional_student():
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        try:
            data = jwt.decode(token, app.config["JWT_SECRET_KEY"], algorithms=["HS256"])
            if data.get("role") == "student":
                return db.session.get(Student, data["user_id"])
        except Exception:
            return None
    return None

# ==========================================================
# Health & Status Endpoint
# ==========================================================

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "app": "SkillBridge AI",
        "database_engine": app.config.get("DB_ENGINE_TYPE", "Unknown"),
        "timestamp": get_utc_now().isoformat()
    })

# ==========================================================
# Authentication Endpoints
# ==========================================================

@app.route("/api/auth/register", methods=["POST"])
def register_student():
    data = request.get_json() or {}
    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    college_name = data.get("college_name", "").strip()

    if not full_name or not email or not password or not college_name:
        return jsonify({"error": "Name, email, password, and college name are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long"}), 400

    if Student.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email address already exists"}), 409

    try:
        student = Student(
            full_name=full_name,
            email=email,
            college_name=college_name,
            degree=data.get("degree", "B.Tech"),
            branch=data.get("branch", "Computer Science & Engineering"),
            year_of_study=data.get("year_of_study", "3rd Year"),
            bio=data.get("bio", ""),
            career_interests=data.get("career_interests", "Full Stack Web Development, AI/ML")
        )
        student.set_password(password)
        db.session.add(student)
        db.session.commit()

        token = generate_token(student.id, role="student")
        return jsonify({
            "message": "Student registration successful!",
            "token": token,
            "user": student.to_dict(include_details=True)
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Registration failed: {str(e)}"}), 500

@app.route("/api/auth/login", methods=["POST"])
def login_student():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    student = Student.query.filter_by(email=email).first()
    if not student or not student.check_password(password):
        return jsonify({"error": "Invalid email or password credentials"}), 401

    token = generate_token(student.id, role="student")
    return jsonify({
        "message": "Login successful!",
        "token": token,
        "user": student.to_dict(include_details=True)
    })

@app.route("/api/auth/admin-login", methods=["POST"])
def login_admin():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    admin = Admin.query.filter_by(email=email).first()
    if not admin or not admin.check_password(password):
        return jsonify({"error": "Invalid administrator credentials"}), 401

    token = generate_token(admin.id, role="admin")
    return jsonify({
        "message": "Admin authentication successful!",
        "token": token,
        "admin": admin.to_dict()
    })

@app.route("/api/auth/me", methods=["GET"])
@token_required
def get_current_user(current_user_id, current_role):
    if current_role == "student":
        student = Student.query.get(current_user_id)
        if not student:
            return jsonify({"error": "Student not found"}), 404
        return jsonify({"role": "student", "user": student.to_dict(include_details=True)})
    elif current_role == "admin":
        admin = Admin.query.get(current_user_id)
        if not admin:
            return jsonify({"error": "Admin not found"}), 404
        return jsonify({"role": "admin", "admin": admin.to_dict()})
    return jsonify({"error": "Unknown role"}), 400

# ==========================================================
# Student Profile & Resume Endpoints
# ==========================================================

@app.route("/api/student/profile", methods=["GET"])
@student_required
def get_student_profile(student):
    return jsonify(student.to_dict(include_details=True))

@app.route("/api/student/profile", methods=["PUT"])
@student_required
def update_student_profile(student):
    data = request.get_json() or {}
    
    if "full_name" in data and data["full_name"].strip():
        student.full_name = data["full_name"].strip()
    if "college_name" in data and data["college_name"].strip():
        student.college_name = data["college_name"].strip()
    if "degree" in data:
        student.degree = data["degree"].strip()
    if "branch" in data:
        student.branch = data["branch"].strip()
    if "year_of_study" in data:
        student.year_of_study = data["year_of_study"].strip()
    if "bio" in data:
        student.bio = data["bio"].strip()
    if "career_interests" in data:
        student.career_interests = data["career_interests"].strip()

    try:
        db.session.commit()
        return jsonify({
            "message": "Profile updated successfully!",
            "user": student.to_dict(include_details=True)
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to update profile: {str(e)}"}), 500

@app.route("/api/student/skills", methods=["POST"])
@student_required
def add_student_skill(student):
    data = request.get_json() or {}
    skill_name = data.get("skill_name", "").strip()
    proficiency = data.get("proficiency", "Intermediate")
    category = data.get("category", "Technical")

    if not skill_name:
        return jsonify({"error": "Skill name is required"}), 400

    # Avoid duplicate skill addition
    existing = StudentSkill.query.filter(
        StudentSkill.student_id == student.id,
        db.func.lower(StudentSkill.skill_name) == skill_name.lower()
    ).first()

    if existing:
        existing.proficiency = proficiency
        existing.category = category
        db.session.commit()
        return jsonify({"message": f"Updated proficiency for {skill_name}", "skill": existing.to_dict()})

    new_skill = StudentSkill(
        student_id=student.id,
        skill_name=skill_name,
        proficiency=proficiency,
        category=category,
        verified_by_resume=False
    )
    db.session.add(new_skill)
    
    # Also record in master skill catalog if not present
    if not Skill.query.filter(db.func.lower(Skill.name) == skill_name.lower()).first():
        db.session.add(Skill(name=skill_name, category=category, popularity=1))

    db.session.commit()
    return jsonify({"message": f"Skill '{skill_name}' added successfully!", "skill": new_skill.to_dict()}), 201

@app.route("/api/student/skills/<int:skill_id>", methods=["DELETE"])
@student_required
def delete_student_skill(student, skill_id):
    skill = StudentSkill.query.filter_by(id=skill_id, student_id=student.id).first()
    if not skill:
        return jsonify({"error": "Skill not found on profile"}), 404

    db.session.delete(skill)
    db.session.commit()
    return jsonify({"message": "Skill removed successfully!"})

@app.route("/api/student/projects", methods=["POST"])
@student_required
def add_student_project(student):
    data = request.get_json() or {}
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()

    if not title or not description:
        return jsonify({"error": "Title and description are required for project"}), 400

    project = Project(
        student_id=student.id,
        title=title,
        description=description,
        technologies_used=data.get("technologies_used", ""),
        project_url=data.get("project_url", "")
    )
    db.session.add(project)
    db.session.commit()
    return jsonify({"message": "Project added successfully!", "project": project.to_dict()}), 201

@app.route("/api/student/projects/<int:project_id>", methods=["DELETE"])
@student_required
def delete_student_project(student, project_id):
    proj = Project.query.filter_by(id=project_id, student_id=student.id).first()
    if not proj:
        return jsonify({"error": "Project not found"}), 404

    db.session.delete(proj)
    db.session.commit()
    return jsonify({"message": "Project deleted successfully!"})

@app.route("/api/student/certifications", methods=["POST"])
@student_required
def add_student_certification(student):
    data = request.get_json() or {}
    name = data.get("name", "").strip()
    issuing_org = data.get("issuing_organization", "").strip()

    if not name or not issuing_org:
        return jsonify({"error": "Certification name and issuing organization are required"}), 400

    cert = Certification(
        student_id=student.id,
        name=name,
        issuing_organization=issuing_org,
        issue_date=data.get("issue_date", "2025"),
        credential_url=data.get("credential_url", "")
    )
    db.session.add(cert)
    db.session.commit()
    return jsonify({"message": "Certification added successfully!", "certification": cert.to_dict()}), 201

@app.route("/api/student/certifications/<int:cert_id>", methods=["DELETE"])
@student_required
def delete_student_certification(student, cert_id):
    cert = Certification.query.filter_by(id=cert_id, student_id=student.id).first()
    if not cert:
        return jsonify({"error": "Certification not found"}), 404

    db.session.delete(cert)
    db.session.commit()
    return jsonify({"message": "Certification removed successfully!"})

# ==========================================================
# Resume Upload & Parsing Endpoint
# ==========================================================

@app.route("/api/student/resume/upload", methods=["POST"])
@student_required
def upload_student_resume(student):
    if "resume" not in request.files:
        return jsonify({"error": "No resume file uploaded"}), 400

    file = request.files["resume"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in Config.ALLOWED_EXTENSIONS:
        return jsonify({"error": f"Unsupported file type. Please upload a PDF ({', '.join(Config.ALLOWED_EXTENSIONS)})"}), 400

    safe_name = f"student_{student.id}_{secure_filename(file.filename)}"
    save_path = Config.UPLOAD_FOLDER / safe_name
    file.save(save_path)

    # Extract text and parse skills
    raw_text = extract_text_from_file(save_path)
    parsed_data = parse_resume_content(raw_text)

    student.resume_filename = safe_name
    student.resume_text = raw_text

    # Auto-add detected skills that are not already present on profile
    added_skills_count = 0
    existing_skills_lower = {s.skill_name.lower() for s in student.skills.all()}
    for sk in parsed_data["extracted_skills"]:
        if sk["name"].lower() not in existing_skills_lower:
            db.session.add(StudentSkill(
                student_id=student.id,
                skill_name=sk["name"],
                proficiency=sk.get("proficiency", "Intermediate"),
                category=sk.get("category", "Technical"),
                verified_by_resume=True
            ))
            existing_skills_lower.add(sk["name"].lower())
            added_skills_count += 1

    db.session.commit()

    return jsonify({
        "message": "Resume uploaded and analyzed by AI successfully!",
        "filename": safe_name,
        "extracted_skills": parsed_data["extracted_skills"],
        "added_skills_count": added_skills_count,
        "detected_degree": parsed_data.get("detected_degree"),
        "detected_branch": parsed_data.get("detected_branch"),
        "user": student.to_dict(include_details=True)
    })

@app.route("/api/student/resume/download", methods=["GET"])
@student_required
def download_resume(student):
    if not student.resume_filename:
        return jsonify({"error": "No resume uploaded yet"}), 404
    return send_from_directory(Config.UPLOAD_FOLDER, student.resume_filename, as_attachment=True)

# ==========================================================
# AI Skill Analysis & Recommendations
# ==========================================================

@app.route("/api/ai/skill-analysis", methods=["GET"])
@student_required
def get_ai_skill_analysis(student):
    student_dict = student.to_dict(include_details=True)
    all_jobs = Job.query.filter_by(is_active=True).all()
    analysis = ai_engine.generate_skill_analysis_report(student_dict, all_jobs)
    return jsonify({
        "student": student_dict,
        "analysis": analysis
    })

@app.route("/api/ai/recommendations", methods=["GET"])
@student_required
def get_ai_job_recommendations(student):
    student_dict = student.to_dict(include_details=True)
    active_jobs = Job.query.filter_by(is_active=True).all()
    
    recommendations = []
    for job in active_jobs:
        job_dict = job.to_dict()
        match_result = ai_engine.match_student_with_job(student_dict, job_dict)
        
        # Check if student has already applied
        app_record = Application.query.filter_by(student_id=student.id, job_id=job.id).first()
        job_dict["application_status"] = app_record.status if app_record else None
        
        recommendations.append({
            "job": job_dict,
            "match": match_result
        })

    # Sort descending by AI compatibility match score
    recommendations.sort(key=lambda x: x["match"]["match_score"], reverse=True)

    return jsonify({
        "total_recommendations": len(recommendations),
        "best_match": recommendations[0] if recommendations else None,
        "recommendations": recommendations
    })

@app.route("/api/ai/skill-gap/<int:job_id>", methods=["GET"])
@student_required
def get_skill_gap_analysis(student, job_id):
    job = Job.query.get(job_id)
    if not job:
        return jsonify({"error": "Opportunity not found"}), 404

    student_dict = student.to_dict(include_details=True)
    job_dict = job.to_dict()
    match_result = ai_engine.match_student_with_job(student_dict, job_dict)

    # Fetch curated learning resources for missing skills
    learning_resources = []
    for missing in match_result["missing_skills"]:
        res_list = LearningResource.query.filter(
            db.func.lower(LearningResource.skill_name) == missing.lower()
        ).all()
        if res_list:
            learning_resources.extend([r.to_dict() for r in res_list])
        else:
            # Provide general dynamic resource fallback
            learning_resources.append({
                "id": 999,
                "skill_name": missing,
                "title": f"Complete {missing} Masterclass & Hands-on Projects",
                "provider": "freeCodeCamp / YouTube",
                "url": f"https://www.youtube.com/results?search_query={missing.replace(' ', '+')}+tutorial",
                "duration": "6-10 Hours",
                "level": "Beginner to Intermediate",
                "rating": 4.8,
                "is_free": True
            })

    # Calculate projected match score if missing skills are learned
    potential_boost = len(match_result["missing_skills"]) * 14.0
    projected_score = min(99.0, match_result["match_score"] + potential_boost)

    return jsonify({
        "job": job_dict,
        "match": match_result,
        "learning_resources": learning_resources,
        "projected_score": round(projected_score, 1),
        "gap_count": len(match_result["missing_skills"])
    })

# ==========================================================
# Jobs & Internships Public Listings
# ==========================================================

@app.route("/api/jobs", methods=["GET"])
def list_jobs():
    job_type = request.args.get("job_type") # 'Internship' or 'Full-time'
    work_mode = request.args.get("work_mode") # 'Work from Home', 'On-site', 'Hybrid'
    location = request.args.get("location")
    search = request.args.get("search", "").strip().lower()
    skill_filter = request.args.get("skill", "").strip().lower()

    query = Job.query.filter_by(is_active=True)

    if job_type:
        query = query.filter(Job.job_type == job_type)
    if work_mode:
        query = query.filter(Job.work_mode == work_mode)
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    if search:
        query = query.filter(
            (Job.title.ilike(f"%{search}%")) |
            (Job.company.ilike(f"%{search}%")) |
            (Job.description.ilike(f"%{search}%"))
        )

    jobs = query.order_by(Job.created_at.desc()).all()
    student = get_optional_student()
    student_dict = student.to_dict(include_details=True) if student else None

    results = []
    for job in jobs:
        job_data = job.to_dict()
        if skill_filter:
            skills_lower = [s.lower() for s in job_data["required_skills"]]
            if skill_filter not in skills_lower and not any(skill_filter in s for s in skills_lower):
                continue

        # If student is logged in, attach AI match score and application status
        if student:
            match_res = ai_engine.match_student_with_job(student_dict, job_data)
            job_data["match_score"] = match_res["match_score"]
            job_data["matched_skills"] = match_res["matched_skills"]
            job_data["missing_skills"] = match_res["missing_skills"]
            
            app_record = Application.query.filter_by(student_id=student.id, job_id=job.id).first()
            job_data["application_status"] = app_record.status if app_record else None
        else:
            job_data["match_score"] = None
            job_data["application_status"] = None

        results.append(job_data)

    # If student is logged in, sort by match score
    if student:
        results.sort(key=lambda x: x["match_score"] or 0, reverse=True)

    return jsonify({
        "total": len(results),
        "jobs": results
    })

@app.route("/api/jobs/<int:job_id>", methods=["GET"])
def get_job_detail(job_id):
    job = Job.query.get(job_id)
    if not job:
        return jsonify({"error": "Opportunity not found"}), 404

    job_data = job.to_dict()
    student = get_optional_student()

    if student:
        student_dict = student.to_dict(include_details=True)
        match_res = ai_engine.match_student_with_job(student_dict, job_data)
        job_data["match"] = match_res
        
        app_record = Application.query.filter_by(student_id=student.id, job_id=job.id).first()
        job_data["application_status"] = app_record.status if app_record else None

    return jsonify(job_data)

# ==========================================================
# Applications (Apply Now) Endpoints
# ==========================================================

@app.route("/api/applications/apply/<int:job_id>", methods=["POST"])
@student_required
def apply_to_job(student, job_id):
    job = Job.query.get(job_id)
    if not job:
        return jsonify({"error": "Opportunity not found"}), 404

    existing = Application.query.filter_by(student_id=student.id, job_id=job_id).first()
    if existing:
        return jsonify({"error": "You have already applied for this opportunity", "application": existing.to_dict()}), 400

    data = request.get_json() or {}
    notes = data.get("notes", "")

    # Calculate match score at submission
    student_dict = student.to_dict(include_details=True)
    match_res = ai_engine.match_student_with_job(student_dict, job.to_dict())

    application = Application(
        student_id=student.id,
        job_id=job_id,
        status="Applied",
        match_score=match_res["match_score"],
        notes=notes
    )
    db.session.add(application)
    db.session.commit()

    return jsonify({
        "message": f"Successfully applied for {job.title} at {job.company}!",
        "application": application.to_dict()
    }), 201

@app.route("/api/student/applications", methods=["GET"])
@student_required
def get_student_applications(student):
    apps = Application.query.filter_by(student_id=student.id).order_by(Application.applied_at.desc()).all()
    return jsonify({
        "total": len(apps),
        "applications": [a.to_dict() for a in apps]
    })

# ==========================================================
# Admin Dashboard Endpoints
# ==========================================================

@app.route("/api/admin/stats", methods=["GET"])
@admin_required
def get_admin_stats(admin):
    total_students = Student.query.count()
    total_jobs = Job.query.filter_by(job_type="Full-time", is_active=True).count()
    total_internships = Job.query.filter_by(job_type="Internship", is_active=True).count()
    total_applications = Application.query.count()
    
    # Top skills demanded in jobs
    all_jobs = Job.query.filter_by(is_active=True).all()
    skill_demand = {}
    for j in all_jobs:
        for sk in j.get_skills_list():
            skill_demand[sk] = skill_demand.get(sk, 0) + 1
    
    top_demanded_skills = [
        {"skill": k, "count": v}
        for k, v in sorted(skill_demand.items(), key=lambda x: x[1], reverse=True)[:8]
    ]

    # Application statuses breakdown
    statuses = ["Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"]
    status_counts = {
        s: Application.query.filter_by(status=s).count()
        for s in statuses
    }

    return jsonify({
        "total_students": total_students,
        "total_jobs": total_jobs,
        "total_internships": total_internships,
        "total_applications": total_applications,
        "top_demanded_skills": top_demanded_skills,
        "application_status_counts": status_counts,
        "database_engine": app.config.get("DB_ENGINE_TYPE", "MySQL")
    })

@app.route("/api/admin/students", methods=["GET"])
@admin_required
def get_all_students(admin):
    students = Student.query.order_by(Student.created_at.desc()).all()
    return jsonify({
        "total": len(students),
        "students": [s.to_dict(include_details=True) for s in students]
    })

@app.route("/api/admin/jobs", methods=["GET"])
@admin_required
def get_admin_jobs(admin):
    jobs = Job.query.order_by(Job.created_at.desc()).all()
    return jsonify({
        "total": len(jobs),
        "jobs": [j.to_dict() for j in jobs]
    })

@app.route("/api/admin/jobs", methods=["POST"])
@admin_required
def create_job(admin):
    data = request.get_json() or {}
    title = data.get("title", "").strip()
    company = data.get("company", "").strip()
    description = data.get("description", "").strip()
    eligibility = data.get("eligibility_criteria", "").strip()
    required_skills = data.get("required_skills", [])

    if not title or not company or not description or not eligibility:
        return jsonify({"error": "Title, company, description, and eligibility criteria are required"}), 400

    if isinstance(required_skills, list):
        req_skills_str = json.dumps([s.strip() for s in required_skills if s.strip()])
    else:
        req_skills_str = json.dumps([s.strip() for s in str(required_skills).split(",") if s.strip()])

    new_job = Job(
        title=title,
        company=company,
        company_logo=data.get("company_logo", ""),
        location=data.get("location", "Bengaluru, India"),
        job_type=data.get("job_type", "Internship"),
        work_mode=data.get("work_mode", "Work from Home"),
        stipend_or_salary=data.get("stipend_or_salary", "₹25,000 / month"),
        experience_level=data.get("experience_level", "Students / Freshers"),
        department=data.get("department", "Engineering"),
        description=description,
        eligibility_criteria=eligibility,
        required_skills=req_skills_str,
        is_demo=bool(data.get("is_demo", False)),
        is_active=bool(data.get("is_active", True)),
        deadline=data.get("deadline", "Rolling basis")
    )
    db.session.add(new_job)
    db.session.commit()

    return jsonify({"message": "Job opportunity posted successfully!", "job": new_job.to_dict()}), 201

@app.route("/api/admin/jobs/<int:job_id>", methods=["PUT"])
@admin_required
def update_job(admin, job_id):
    job = Job.query.get(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404

    data = request.get_json() or {}
    if "title" in data: job.title = data["title"].strip()
    if "company" in data: job.company = data["company"].strip()
    if "location" in data: job.location = data["location"].strip()
    if "job_type" in data: job.job_type = data["job_type"].strip()
    if "work_mode" in data: job.work_mode = data["work_mode"].strip()
    if "stipend_or_salary" in data: job.stipend_or_salary = data["stipend_or_salary"].strip()
    if "department" in data: job.department = data["department"].strip()
    if "description" in data: job.description = data["description"].strip()
    if "eligibility_criteria" in data: job.eligibility_criteria = data["eligibility_criteria"].strip()
    if "is_demo" in data: job.is_demo = bool(data["is_demo"])
    if "is_active" in data: job.is_active = bool(data["is_active"])
    if "deadline" in data: job.deadline = data["deadline"].strip()

    if "required_skills" in data:
        skills = data["required_skills"]
        if isinstance(skills, list):
            job.required_skills = json.dumps([s.strip() for s in skills if s.strip()])
        else:
            job.required_skills = json.dumps([s.strip() for s in str(skills).split(",") if s.strip()])

    db.session.commit()
    return jsonify({"message": "Opportunity updated successfully!", "job": job.to_dict()})

@app.route("/api/admin/jobs/<int:job_id>", methods=["DELETE"])
@admin_required
def delete_job(admin, job_id):
    job = Job.query.get(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404

    db.session.delete(job)
    db.session.commit()
    return jsonify({"message": f"Job '{job.title}' deleted successfully!"})

@app.route("/api/admin/applications", methods=["GET"])
@admin_required
def get_all_applications(admin):
    apps = Application.query.order_by(Application.applied_at.desc()).all()
    return jsonify({
        "total": len(apps),
        "applications": [a.to_dict() for a in apps]
    })

@app.route("/api/admin/applications/<int:app_id>/status", methods=["PUT"])
@admin_required
def update_application_status(admin, app_id):
    app_record = Application.query.get(app_id)
    if not app_record:
        return jsonify({"error": "Application not found"}), 404

    data = request.get_json() or {}
    new_status = data.get("status")
    allowed_statuses = ["Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"]

    if new_status not in allowed_statuses:
        return jsonify({"error": f"Invalid status. Must be one of: {', '.join(allowed_statuses)}"}), 400

    app_record.status = new_status
    if "notes" in data:
        app_record.notes = data["notes"]

    db.session.commit()
    return jsonify({
        "message": f"Application status updated to '{new_status}' successfully!",
        "application": app_record.to_dict()
    })

# ==========================================================
# Master Skills & Learning Resources
# ==========================================================

@app.route("/api/skills/master", methods=["GET"])
def get_master_skills():
    skills = Skill.query.order_by(Skill.name.asc()).all()
    return jsonify([s.to_dict() for s in skills])

@app.route("/api/learning-resources", methods=["GET"])
def get_learning_resources():
    resources = LearningResource.query.all()
    return jsonify([r.to_dict() for r in resources])

# ==========================================================
# Application Runner
# ==========================================================

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"\n========================================================")
    print(f"🚀 SkillBridge AI Backend running on http://127.0.0.1:{port}")
    print(f"   Database engine: {app.config.get('DB_ENGINE_TYPE')}")
    print(f"========================================================\n")
    app.run(host="127.0.0.1", port=port, debug=True)
