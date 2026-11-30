import re
from pathlib import Path
from pypdf import PdfReader

# Comprehensive Knowledge Base of Skills categorized
MASTER_SKILL_CATALOG = {
    "Programming Language": [
        "Python", "Java", "C++", "C", "C#", "JavaScript", "TypeScript", "Go", "Golang",
        "Rust", "PHP", "Ruby", "Swift", "Kotlin", "Dart", "R", "Scala", "Shell", "Bash"
    ],
    "Frontend": [
        "React", "React.js", "Next.js", "Vue.js", "Vue", "Angular", "HTML", "HTML5",
        "CSS", "CSS3", "Tailwind CSS", "Bootstrap", "Redux", "Sass", "SCSS", "jQuery",
        "Vite", "Webpack", "Responsive Design", "UI/UX"
    ],
    "Backend": [
        "Node.js", "Express.js", "Express", "Flask", "Django", "FastAPI", "Spring Boot",
        "Spring", "ASP.NET", ".NET", "Ruby on Rails", "REST APIs", "RESTful API",
        "GraphQL", "Microservices", "Socket.io", "gRPC"
    ],
    "Database": [
        "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "SQLite", "Firebase",
        "Oracle", "Cassandra", "DynamoDB", "MariaDB", "Prisma", "SQLAlchemy"
    ],
    "AI / Machine Learning & Data Science": [
        "Machine Learning", "Deep Learning", "Natural Language Processing", "NLP",
        "Computer Vision", "TensorFlow", "PyTorch", "Keras", "Scikit-Learn",
        "Pandas", "NumPy", "Matplotlib", "Seaborn", "OpenCV", "Hugging Face",
        "Large Language Models", "LLMs", "Generative AI", "Data Analysis", "Data Science"
    ],
    "Cloud & DevOps": [
        "AWS", "Amazon Web Services", "Azure", "Google Cloud", "GCP", "Docker",
        "Kubernetes", "Git", "GitHub", "GitLab", "CI/CD", "Linux", "Terraform",
        "Nginx", "Jenkins", "Ansible", "Cloudflare"
    ],
    "Core & Soft Skills": [
        "Data Structures", "Algorithms", "DSA", "System Design", "Object Oriented Programming",
        "OOP", "Problem Solving", "Critical Thinking", "Team Leadership", "Communication",
        "Time Management", "Agile", "Scrum", "Git Version Control"
    ]
}

def extract_text_from_pdf(file_path: Path) -> str:
    """Extracts text from PDF file using pypdf."""
    text_content = []
    try:
        reader = PdfReader(str(file_path))
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text_content.append(extracted)
        return "\n".join(text_content)
    except Exception as e:
        print(f"[ResumeParser] Error reading PDF {file_path}: {e}")
        return ""

def extract_text_from_file(file_path: Path) -> str:
    """Extracts text from PDF or text file."""
    suffix = file_path.suffix.lower()
    if suffix == ".pdf":
        return extract_text_from_pdf(file_path)
    elif suffix in [".txt", ".md"]:
        try:
            return file_path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            return ""
    return ""

def parse_resume_content(raw_text: str) -> dict:
    """
    Parses resume text and extracts:
    - Detected skills with categories
    - Emails, phone numbers
    - Degree and branch indicators
    - Overall summary
    """
    if not raw_text:
        return {
            "extracted_skills": [],
            "email": None,
            "phone": None,
            "detected_degree": None,
            "detected_branch": None,
            "summary": "No text could be extracted from resume."
        }

    lower_text = raw_text.lower()
    detected_skills = []
    seen_skills = set()

    for category, skills in MASTER_SKILL_CATALOG.items():
        for skill in skills:
            # Word boundary regex for exact matching (avoid matching "C" inside "Cat")
            escaped = re.escape(skill)
            if skill.lower() in ["c", "r"]:
                pattern = rf"(?i)(?:\b|\s){escaped}(?:\b|\s|,|\.)"
            elif "+" in skill or "#" in skill or "." in skill:
                pattern = rf"(?i)(?:\b|\s){escaped}(?:\b|\s|,|\.)"
            else:
                pattern = rf"(?i)\b{escaped}\b"

            if re.search(pattern, raw_text):
                canonical = skill
                # Clean aliases
                if canonical in ["React.js", "React"]: canonical = "React"
                if canonical in ["Node.js", "Express.js"]: canonical = canonical.replace(".js", "")
                if canonical not in seen_skills:
                    seen_skills.add(canonical)
                    detected_skills.append({
                        "name": canonical,
                        "category": category,
                        "verified_by_resume": True,
                        "proficiency": "Intermediate"
                    })

    # Email extraction
    email_match = re.search(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+", raw_text)
    email = email_match.group(0) if email_match else None

    # Phone extraction
    phone_match = re.search(r"(?:\+91[\-\s]?)?[6789]\d{9}", raw_text)
    phone = phone_match.group(0) if phone_match else None

    # Degree hints
    degree = None
    if re.search(r"\bb\.?tech\b|\bbachelor of technology\b", lower_text):
        degree = "B.Tech"
    elif re.search(r"\bb\.?e\.?\b|\bbachelor of engineering\b", lower_text):
        degree = "B.E."
    elif re.search(r"\bm\.?tech\b", lower_text):
        degree = "M.Tech"
    elif re.search(r"\bbca\b", lower_text):
        degree = "BCA"
    elif re.search(r"\bmca\b", lower_text):
        degree = "MCA"

    # Branch hints
    branch = None
    if "computer science" in lower_text or "cse" in lower_text:
        branch = "Computer Science & Engineering"
    elif "information technology" in lower_text or "it" in lower_text:
        branch = "Information Technology"
    elif "artificial intelligence" in lower_text or "data science" in lower_text or "ai & ds" in lower_text:
        branch = "AI & Data Science"
    elif "electronics" in lower_text or "ece" in lower_text:
        branch = "Electronics & Communication"

    return {
        "extracted_skills": detected_skills,
        "email": email,
        "phone": phone,
        "detected_degree": degree,
        "detected_branch": branch,
        "total_skills_found": len(detected_skills),
        "raw_text_length": len(raw_text)
    }
