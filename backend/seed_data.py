import json
from database import db
from models import Admin, Student, Skill, StudentSkill, Job, Project, Certification, LearningResource, Application

SAMPLE_JOBS = [
    {
        "title": "Software Development Engineer (SDE) Intern",
        "company": "Amazon",
        "company_logo": "https://upload.wikimedia.org/wikipedia/commons/4/4a/Amazon_icon.svg",
        "location": "Hyderabad, India",
        "job_type": "Internship",
        "work_mode": "Hybrid",
        "stipend_or_salary": "₹80,000 / month",
        "experience_level": "Students / Freshers",
        "department": "Core Platform Engineering",
        "description": "We are looking for enthusiastic SDE Interns to build scalable, fault-tolerant distributed web services. You will collaborate with senior engineers to design APIs, implement frontend micro-components, and write clean, modular code.",
        "eligibility_criteria": "Pursuing B.Tech / B.E. / M.Tech in Computer Science or related branch. 2026/2027 graduating batch. Minimum 7.0 CGPA.",
        "required_skills": json.dumps(["Python", "SQL", "Machine Learning", "HTML", "React"]),
        "is_demo": False,
        "is_active": True,
        "deadline": "April 30, 2026"
    },
    {
        "title": "Full Stack Web Developer Intern",
        "company": "Razorpay",
        "company_logo": "https://razorpay.com/favicon.ico",
        "location": "Bengaluru, India",
        "job_type": "Internship",
        "work_mode": "Work from Home",
        "stipend_or_salary": "₹45,000 / month",
        "experience_level": "Students / 0-1 Years",
        "department": "Fintech Products",
        "description": "Join India's leading financial technology infrastructure team! You will develop modern web dashboards using React, optimize backend RESTful APIs with Python/Node, and interact with relational databases.",
        "eligibility_criteria": "Hands-on experience with frontend frameworks and database modeling. Open to all engineering disciplines.",
        "required_skills": json.dumps(["React", "Python", "SQL", "HTML", "CSS", "Git"]),
        "is_demo": False,
        "is_active": True,
        "deadline": "May 15, 2026"
    },
    {
        "title": "AI & Machine Learning Research Intern",
        "company": "Microsoft Research",
        "company_logo": "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
        "location": "Bengaluru, India",
        "job_type": "Internship",
        "work_mode": "Hybrid",
        "stipend_or_salary": "₹95,000 / month",
        "experience_level": "Students / Freshers",
        "department": "Applied Sciences & AI",
        "description": "Work alongside world-class AI scientists on NLP models, generative intelligence, and predictive algorithms. You will evaluate neural networks, analyze large datasets, and contribute to cutting-edge publications.",
        "eligibility_criteria": "Strong foundation in Linear Algebra, Probability, Machine Learning algorithms, and Python programming.",
        "required_skills": json.dumps(["Python", "Machine Learning", "Deep Learning", "NLP", "SQL", "Pandas"]),
        "is_demo": False,
        "is_active": True,
        "deadline": "Rolling basis"
    },
    {
        "title": "Frontend React Developer (Graduate Trainee)",
        "company": "Swiggy",
        "company_logo": "https://www.swiggy.com/favicon.ico",
        "location": "Bengaluru, India",
        "job_type": "Full-time",
        "work_mode": "On-site",
        "stipend_or_salary": "₹12 - 16 LPA",
        "experience_level": "Freshers (0-1 Years)",
        "department": "Consumer Apps",
        "description": "Craft lightning-fast, pixel-perfect user experiences for millions of daily active users. You will build reusable component systems, integrate REST/GraphQL endpoints, and ensure cross-browser responsiveness.",
        "eligibility_criteria": "B.Tech/BCA/MCA with proven personal or freelance projects in React and modern JavaScript.",
        "required_skills": json.dumps(["React", "JavaScript", "HTML", "CSS", "Tailwind CSS", "Git"]),
        "is_demo": False,
        "is_active": True,
        "deadline": "May 30, 2026"
    },
    {
        "title": "Junior Python Backend Developer",
        "company": "Zomato",
        "company_logo": "https://www.zomato.com/favicon.ico",
        "location": "Gurugram, India",
        "job_type": "Full-time",
        "work_mode": "Hybrid",
        "stipend_or_salary": "₹10 - 14 LPA",
        "experience_level": "Entry Level (0-2 Years)",
        "department": "Logistics & Core API",
        "description": "Build high-throughput RESTful services, database query optimizations, and background queue workers powering real-time order tracking and dispatch algorithms.",
        "eligibility_criteria": "Solid grasp of Python, Object-Oriented Design, Relational Databases (MySQL/PostgreSQL), and caching mechanisms.",
        "required_skills": json.dumps(["Python", "SQL", "Flask", "Django", "REST APIs", "Git"]),
        "is_demo": False,
        "is_active": True,
        "deadline": "June 10, 2026"
    },
    {
        "title": "Cloud & DevOps Engineering Intern",
        "company": "Tata Consultancy Services (TCS)",
        "company_logo": "https://www.tcs.com/favicon.ico",
        "location": "Pune, India",
        "job_type": "Internship",
        "work_mode": "On-site",
        "stipend_or_salary": "₹28,000 / month",
        "experience_level": "Students / Freshers",
        "department": "Cloud Transformation Unit",
        "description": "Learn and deploy CI/CD pipelines, containerize backend microservices with Docker, and configure cloud environments on AWS and Azure.",
        "eligibility_criteria": "Basic understanding of Linux commands, networking fundamentals, and scripting.",
        "required_skills": json.dumps(["Linux", "Git", "Docker", "AWS", "Python", "Problem Solving"]),
        "is_demo": False,
        "is_active": True,
        "deadline": "May 20, 2026"
    },
    {
        "title": "Mobile App Developer Intern (Flutter / React Native)",
        "company": "PhonePe",
        "company_logo": "https://www.phonepe.com/favicon.ico",
        "location": "Bengaluru, India",
        "job_type": "Internship",
        "work_mode": "Work from Home",
        "stipend_or_salary": "₹50,000 / month",
        "experience_level": "Students / Freshers",
        "department": "Merchant Payments",
        "description": "Develop dynamic cross-platform mobile apps, integrate biometric authentication and secure payment gateways, and optimize rendering performance.",
        "eligibility_criteria": "Knowledge of mobile UI architecture, state management (Redux/Provider), and REST APIs.",
        "required_skills": json.dumps(["React", "JavaScript", "REST APIs", "HTML", "CSS", "Problem Solving"]),
        "is_demo": True,
        "is_active": True,
        "deadline": "Rolling basis"
    },
    {
        "title": "Associate Data Analyst",
        "company": "Deloitte",
        "company_logo": "https://www2.deloitte.com/favicon.ico",
        "location": "Hyderabad, India",
        "job_type": "Full-time",
        "work_mode": "Hybrid",
        "stipend_or_salary": "₹8.5 - 11 LPA",
        "experience_level": "Freshers / Entry Level",
        "department": "Analytics & Cognitive",
        "description": "Perform exploratory data analysis on enterprise client datasets, generate visual dashboards, and extract business intelligence actionable insights.",
        "eligibility_criteria": "Proficiency in SQL data manipulation, Python (Pandas), and spreadsheet modeling.",
        "required_skills": json.dumps(["SQL", "Python", "Data Analysis", "Communication", "Problem Solving"]),
        "is_demo": True,
        "is_active": True,
        "deadline": "July 1, 2026"
    },
    {
        "title": "Java Enterprise Backend Trainee",
        "company": "Infosys",
        "company_logo": "https://www.infosys.com/favicon.ico",
        "location": "Mysuru / Bengaluru, India",
        "job_type": "Full-time",
        "work_mode": "On-site",
        "stipend_or_salary": "₹6.5 - 9 LPA",
        "experience_level": "Freshers (2025/2026 Batch)",
        "department": "Financial Services Group",
        "description": "Design and maintain secure enterprise banking systems utilizing Java Spring Boot, Hibernate ORM, and MySQL database clusters.",
        "eligibility_criteria": "Strong foundation in Core Java, OOP concepts, SQL queries, and Data Structures.",
        "required_skills": json.dumps(["Java", "SQL", "Spring Boot", "Git", "Data Structures", "Problem Solving"]),
        "is_demo": False,
        "is_active": True,
        "deadline": "June 15, 2026"
    },
    {
        "title": "Web Application Security Intern",
        "company": "Cred",
        "company_logo": "https://cred.club/favicon.ico",
        "location": "Bengaluru, India",
        "job_type": "Internship",
        "work_mode": "Work from Home",
        "stipend_or_salary": "₹60,000 / month",
        "experience_level": "Students / Freshers",
        "department": "Information Security",
        "description": "Perform vulnerability assessment and penetration testing (VAPT), inspect web application code for OWASP Top 10 vulnerabilities, and recommend security mitigations.",
        "eligibility_criteria": "Deep curiosity for cybersecurity, web protocols (HTTP, TLS), and script automation.",
        "required_skills": json.dumps(["Python", "Linux", "REST APIs", "Problem Solving", "Git"]),
        "is_demo": True,
        "is_active": True,
        "deadline": "Rolling basis"
    }
]

SAMPLE_RESOURCES = [
    {
        "skill_name": "Machine Learning",
        "title": "Machine Learning Specialization by Andrew Ng",
        "provider": "Coursera / Stanford Online",
        "url": "https://www.coursera.org/specializations/machine-learning-introduction",
        "duration": "8 Weeks",
        "level": "Beginner to Intermediate",
        "rating": 4.9,
        "is_free": True
    },
    {
        "skill_name": "Machine Learning",
        "title": "Scikit-Learn and ML in Python Crash Course",
        "provider": "freeCodeCamp (YouTube)",
        "url": "https://www.youtube.com/watch?v=0B5eIE_1vpU",
        "duration": "10 Hours",
        "level": "Beginner",
        "rating": 4.8,
        "is_free": True
    },
    {
        "skill_name": "Deep Learning",
        "title": "Deep Learning Specialization",
        "provider": "DeepLearning.AI",
        "url": "https://www.coursera.org/specializations/deep-learning",
        "duration": "12 Weeks",
        "level": "Intermediate to Advanced",
        "rating": 4.9,
        "is_free": False
    },
    {
        "skill_name": "NLP",
        "title": "Natural Language Processing with Hugging Face & Transformers",
        "provider": "Hugging Face Official Course",
        "url": "https://huggingface.co/learn/nlp-course",
        "duration": "4 Weeks",
        "level": "Intermediate",
        "rating": 4.9,
        "is_free": True
    },
    {
        "skill_name": "Docker",
        "title": "Docker & Containers for Beginners",
        "provider": "freeCodeCamp",
        "url": "https://www.youtube.com/watch?v=fqMOX6JJhGo",
        "duration": "3 Hours",
        "level": "Beginner",
        "rating": 4.7,
        "is_free": True
    },
    {
        "skill_name": "AWS",
        "title": "AWS Certified Cloud Practitioner Essentials",
        "provider": "AWS Skill Builder",
        "url": "https://explore.skillbuilder.aws/learn",
        "duration": "6 Hours",
        "level": "Beginner",
        "rating": 4.8,
        "is_free": True
    },
    {
        "skill_name": "Spring Boot",
        "title": "Spring Boot 3 & Hibernate for Beginners",
        "provider": "Udemy",
        "url": "https://www.udemy.com/topic/spring-boot/",
        "duration": "24 Hours",
        "level": "Intermediate",
        "rating": 4.7,
        "is_free": False
    },
    {
        "skill_name": "Data Structures",
        "title": "Mastering Data Structures and Algorithms with LeetCode",
        "provider": "NeetCode.io",
        "url": "https://neetcode.io",
        "duration": "Self-paced",
        "level": "Intermediate to Advanced",
        "rating": 4.9,
        "is_free": True
    },
    {
        "skill_name": "Tailwind CSS",
        "title": "Tailwind CSS from Scratch & Portfolio Projects",
        "provider": "freeCodeCamp",
        "url": "https://www.youtube.com/watch?v=dFgzHOX84xQ",
        "duration": "4 Hours",
        "level": "Beginner",
        "rating": 4.8,
        "is_free": True
    },
    {
        "skill_name": "React",
        "title": "Full Modern React 19 Tutorial with Hooks & Context",
        "provider": "React Official Documentation",
        "url": "https://react.dev/learn",
        "duration": "Self-paced",
        "level": "Beginner to Advanced",
        "rating": 4.9,
        "is_free": True
    }
]

MASTER_SKILLS = [
    ("Python", "Programming Language"),
    ("Java", "Programming Language"),
    ("C++", "Programming Language"),
    ("JavaScript", "Programming Language"),
    ("TypeScript", "Programming Language"),
    ("HTML", "Frontend"),
    ("CSS", "Frontend"),
    ("React", "Frontend"),
    ("Tailwind CSS", "Frontend"),
    ("Bootstrap", "Frontend"),
    ("Node.js", "Backend"),
    ("Flask", "Backend"),
    ("Django", "Backend"),
    ("Spring Boot", "Backend"),
    ("REST APIs", "Backend"),
    ("SQL", "Database"),
    ("MySQL", "Database"),
    ("PostgreSQL", "Database"),
    ("MongoDB", "Database"),
    ("Machine Learning", "AI & Data"),
    ("Deep Learning", "AI & Data"),
    ("NLP", "AI & Data"),
    ("Pandas", "AI & Data"),
    ("Scikit-learn", "AI & Data"),
    ("Git", "DevOps & Tools"),
    ("Docker", "DevOps & Tools"),
    ("AWS", "DevOps & Tools"),
    ("Linux", "DevOps & Tools"),
    ("Problem Solving", "Core & Soft Skills"),
    ("Data Structures", "Core & Soft Skills"),
    ("Communication", "Core & Soft Skills")
]

def seed_database():
    """Seeds the database with essential default and demo data."""
    # 1. Master Skills
    for name, cat in MASTER_SKILLS:
        if not Skill.query.filter_by(name=name).first():
            db.session.add(Skill(name=name, category=cat, popularity=10))

    # 2. Learning Resources
    for res in SAMPLE_RESOURCES:
        existing = LearningResource.query.filter_by(title=res["title"]).first()
        if not existing:
            db.session.add(LearningResource(**res))

    # 3. Default Admin: admin@skillbridge.ai / admin123
    admin = Admin.query.filter_by(email="admin@skillbridge.ai").first()
    if not admin:
        admin = Admin(
            full_name="Platform Administrator",
            email="admin@skillbridge.ai",
            role="Super Administrator"
        )
        admin.set_password("admin123")
        db.session.add(admin)
    else:
        admin.set_password("admin123")

    # 4. Default Student: rahul.sharma@example.com / password123
    student = Student.query.filter_by(email="rahul.sharma@example.com").first()
    if not student:
        student = Student(
            full_name="Rahul Sharma",
            email="rahul.sharma@example.com",
            college_name="National Institute of Technology (NIT)",
            degree="B.Tech",
            branch="Computer Science & Engineering",
            year_of_study="3rd Year",
            bio="Aspiring Full Stack & AI developer passionate about solving real-world challenges through elegant software design.",
            career_interests="Full Stack Web Development, Machine Learning, Cloud Systems"
        )
        student.set_password("password123")
        db.session.add(student)
        db.session.flush()
    else:
        student.set_password("password123")

        # Add Rahul's default skills (Python, Java, HTML, CSS, SQL, React) as specified in prompt!
        rahul_skills = [
            ("Python", "Advanced", "Programming Language"),
            ("Java", "Intermediate", "Programming Language"),
            ("HTML", "Advanced", "Frontend"),
            ("CSS", "Intermediate", "Frontend"),
            ("SQL", "Intermediate", "Database"),
            ("React", "Intermediate", "Frontend"),
            ("Git", "Intermediate", "DevOps & Tools"),
            ("Problem Solving", "Advanced", "Core & Soft Skills")
        ]
        for sk_name, prof, cat in rahul_skills:
            db.session.add(StudentSkill(
                student_id=student.id,
                skill_name=sk_name,
                proficiency=prof,
                category=cat,
                verified_by_resume=True
            ))

        # Add Projects
        p1 = Project(
            student_id=student.id,
            title="Campus Event Hub",
            description="A full-stack student portal built for university societies to manage event registrations, generate digital entry passes, and coordinate schedules.",
            technologies_used="React, Python, Flask, SQL",
            project_url="https://github.com/rahul/campus-event-hub"
        )
        p2 = Project(
            student_id=student.id,
            title="AI Housing Price Predictor",
            description="Machine learning regression system analyzing historical metropolitan housing data using scikit-learn algorithms with interactive visual insights.",
            technologies_used="Python, Scikit-learn, Pandas, HTML",
            project_url="https://github.com/rahul/house-price-prediction"
        )
        db.session.add(p1)
        db.session.add(p2)

        # Add Certifications
        c1 = Certification(
            student_id=student.id,
            name="Python for Everybody Specialization",
            issuing_organization="University of Michigan / Coursera",
            issue_date="2024",
            credential_url="https://coursera.org/verify/sample1"
        )
        c2 = Certification(
            student_id=student.id,
            name="Meta Front-End Developer Professional Certificate",
            issuing_organization="Meta",
            issue_date="2025",
            credential_url="https://coursera.org/verify/sample2"
        )
        db.session.add(c1)
        db.session.add(c2)

    # 5. Seed Jobs & Internships
    for job_data in SAMPLE_JOBS:
        existing = Job.query.filter_by(title=job_data["title"], company=job_data["company"]).first()
        if not existing:
            job = Job(**job_data)
            db.session.add(job)

    db.session.commit()
    print("[SkillBridge Seed] Database seeded successfully with initial data, sample jobs, and demo user!")
