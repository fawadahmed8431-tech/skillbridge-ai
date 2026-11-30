import math
import re
from collections import Counter

# Normalized skill alias map to handle variations like "React.js" -> "react", "NodeJS" -> "node.js"
SKILL_ALIASES = {
    "react": "react",
    "react.js": "react",
    "reactjs": "react",
    "node": "node.js",
    "node.js": "node.js",
    "nodejs": "node.js",
    "python": "python",
    "python3": "python",
    "js": "javascript",
    "javascript": "javascript",
    "ts": "typescript",
    "typescript": "typescript",
    "ml": "machine learning",
    "machine learning": "machine learning",
    "deep learning": "deep learning",
    "dl": "deep learning",
    "nlp": "natural language processing",
    "natural language processing": "nlp",
    "sql": "sql",
    "mysql": "mysql",
    "postgresql": "postgresql",
    "postgres": "postgresql",
    "mongo": "mongodb",
    "mongodb": "mongodb",
    "aws": "aws",
    "amazon web services": "aws",
    "docker": "docker",
    "k8s": "kubernetes",
    "kubernetes": "kubernetes",
    "html": "html",
    "html5": "html",
    "css": "css",
    "css3": "css",
    "tailwind": "tailwind css",
    "tailwind css": "tailwind css",
    "tailwindcss": "tailwind css",
    "cpp": "c++",
    "c++": "c++",
    "c#": "c#",
    "csharp": "c#",
    "git": "git",
    "github": "git",
    "rest api": "rest apis",
    "rest apis": "rest apis",
    "api": "rest apis",
}

def normalize_skill(skill_name: str) -> str:
    cleaned = skill_name.strip().lower()
    return SKILL_ALIASES.get(cleaned, cleaned)

class TFIDFCosineEngine:
    """
    Standard Natural Language Processing (NLP) TF-IDF & Cosine Similarity Engine.
    Computes Term Frequency - Inverse Document Frequency and Cosine Similarity
    between student profile vectors and job vacancy vectors.
    """
    def __init__(self):
        self.stop_words = {
            "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are",
            "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
            "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for", "from", "further",
            "had", "has", "have", "having", "he", "her", "here", "hers", "herself", "him", "himself", "his",
            "how", "i", "if", "in", "into", "is", "it", "its", "itself", "just", "me", "more", "most", "my",
            "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "our", "ours",
            "ourselves", "out", "over", "own", "same", "she", "should", "so", "some", "such", "than", "that",
            "the", "their", "theirs", "them", "themselves", "then", "there", "these", "they", "this", "those",
            "through", "to", "too", "under", "until", "up", "very", "was", "we", "were", "what", "when",
            "where", "which", "while", "who", "whom", "why", "with", "would", "you", "your", "yours"
        }

    def tokenize(self, text: str) -> list:
        tokens = re.findall(r"[a-zA-Z0-9\+#\.]+", text.lower())
        return [t for t in tokens if len(t) > 1 and t not in self.stop_words]

    def compute_cosine_similarity(self, text1: str, text2: str) -> float:
        """
        Computes standard TF-IDF Cosine Similarity:
        TF(t, d) = count(t, d) / total_tokens(d)
        IDF(t) = ln((N + 1) / (df(t) + 1)) + 1
        Cosine Similarity = (v1 . v2) / (||v1|| * ||v2||)
        """
        tokens1 = self.tokenize(text1)
        tokens2 = self.tokenize(text2)
        if not tokens1 or not tokens2:
            return 0.0

        tf1 = Counter(tokens1)
        tf2 = Counter(tokens2)
        all_terms = set(tf1.keys()) | set(tf2.keys())

        # 2-document corpus for pairwise comparison
        tfidf1 = {}
        tfidf2 = {}
        total_len1 = len(tokens1)
        total_len2 = len(tokens2)

        for term in all_terms:
            df = (1 if term in tf1 else 0) + (1 if term in tf2 else 0)
            idf = math.log(3.0 / (df + 1.0)) + 1.0
            tfidf1[term] = (tf1[term] / total_len1) * idf
            tfidf2[term] = (tf2[term] / total_len2) * idf

        dot_product = sum(tfidf1[t] * tfidf2[t] for t in all_terms)
        norm1 = math.sqrt(sum(v * v for v in tfidf1.values()))
        norm2 = math.sqrt(sum(v * v for v in tfidf2.values()))

        if norm1 == 0.0 or norm2 == 0.0:
            return 0.0

        return dot_product / (norm1 * norm2)

class AIMatchingEngine:
    def __init__(self):
        self.nlp = TFIDFCosineEngine()

    def calculate_skill_overlap(self, student_skills: list, job_required_skills: list) -> dict:
        """
        Calculates exact and normalized skill overlaps between student and job.
        Returns matched_skills, missing_skills, overlap_percentage.
        """
        if not job_required_skills:
            return {
                "matched_skills": [],
                "missing_skills": [],
                "overlap_ratio": 1.0,
                "overlap_percentage": 100.0
            }

        student_normalized = {normalize_skill(s): s for s in student_skills}
        job_normalized = {normalize_skill(s): s for s in job_required_skills}

        matched_keys = set(student_normalized.keys()) & set(job_normalized.keys())
        missing_keys = set(job_normalized.keys()) - set(student_normalized.keys())

        # Original casing for UI display
        matched_skills = [job_normalized[k] for k in matched_keys]
        missing_skills = [job_normalized[k] for k in missing_keys]

        overlap_ratio = len(matched_keys) / len(job_normalized) if job_normalized else 0.0
        overlap_percentage = round(overlap_ratio * 100, 1)

        return {
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "overlap_ratio": overlap_ratio,
            "overlap_percentage": overlap_percentage
        }

    def match_student_with_job(self, student_data: dict, job_data: dict) -> dict:
        """
        Main AI Matching Algorithm combining:
        1. Direct skill overlap (65% weight)
        2. TF-IDF Cosine Similarity on rich student profile vs job details (35% weight)
        3. Proficiency & Project contextual bonus (up to 5% boost)
        """
        student_skills = student_data.get("skills", [])
        if isinstance(student_skills, list) and len(student_skills) > 0 and isinstance(student_skills[0], dict):
            skill_names = [s.get("skill_name") for s in student_skills]
        else:
            skill_names = [s for s in student_skills if isinstance(s, str)]

        job_skills = job_data.get("required_skills", [])
        if isinstance(job_skills, str):
            job_skills = [s.strip() for s in job_skills.split(",") if s.strip()]

        # 1. Skill Overlap Analysis
        overlap_res = self.calculate_skill_overlap(skill_names, job_skills)
        matched_skills = overlap_res["matched_skills"]
        missing_skills = overlap_res["missing_skills"]
        overlap_pct = overlap_res["overlap_percentage"]

        # 2. Rich Text Preparation for NLP TF-IDF
        student_corpus_parts = [
            " ".join(skill_names),
            student_data.get("degree", ""),
            student_data.get("branch", ""),
            student_data.get("career_interests", ""),
            student_data.get("bio", ""),
            student_data.get("resume_text", "")
        ]
        for proj in student_data.get("projects", []):
            if isinstance(proj, dict):
                student_corpus_parts.append(proj.get("title", ""))
                student_corpus_parts.append(proj.get("description", ""))
                student_corpus_parts.append(proj.get("technologies_used", ""))

        student_doc = " ".join([p for p in student_corpus_parts if p])

        job_corpus_parts = [
            job_data.get("title", ""),
            job_data.get("department", ""),
            job_data.get("description", ""),
            job_data.get("eligibility_criteria", ""),
            " ".join(job_skills)
        ]
        job_doc = " ".join([p for p in job_corpus_parts if p])

        # 3. TF-IDF Cosine Similarity
        cosine_sim = self.nlp.compute_cosine_similarity(student_doc, job_doc)
        cosine_pct = round(cosine_sim * 100, 1)

        # 4. Composite Compatibility Score
        weighted_score = (overlap_pct * 0.65) + (cosine_pct * 0.35)

        # Minor project / certification boost if relevant
        proj_tech_matches = 0
        for proj in student_data.get("projects", []):
            if isinstance(proj, dict):
                used = proj.get("technologies_used", "").lower()
                for js in job_skills:
                    if js.lower() in used:
                        proj_tech_matches += 1
        bonus = min(5.0, proj_tech_matches * 1.5)

        final_match_pct = round(min(100.0, max(5.0, weighted_score + bonus)), 1)

        # 5. Explainable AI Match Reasoning ("Why each opportunity matches the student")
        reasons = []
        if len(matched_skills) > 0:
            reasons.append(f"Strong overlap with {len(matched_skills)} required skills: {', '.join(matched_skills[:4])}.")
        if cosine_pct >= 25.0:
            reasons.append(f"High profile alignment ({cosine_pct}% semantic TF-IDF similarity) with role responsibilities.")
        if student_data.get("career_interests") and any(i.lower().strip() in job_data.get("title", "").lower() or i.lower().strip() in job_data.get("department", "").lower() for i in student_data.get("career_interests", "").split(",")):
            reasons.append("Directly matches your designated career interests.")
        if proj_tech_matches > 0:
            reasons.append(f"Your past projects already demonstrate hands-on experience in {proj_tech_matches} matching technologies.")
        if not reasons:
            reasons.append("Foundational alignment with strong potential for growth after acquiring missing skills.")

        # Recommendations to improve compatibility
        recommendations = []
        if missing_skills:
            top_missing = missing_skills[:3]
            recommendations.append(f"Learn {', '.join(top_missing)} to boost compatibility score above {min(98, int(final_match_pct + len(top_missing) * 12))}%.")
            recommendations.append("Build a portfolio project that showcases end-to-end integration of these technologies.")
        else:
            recommendations.append("Outstanding match! Your profile satisfies all primary requirements. Prepare for technical interviews!")

        return {
            "match_score": final_match_pct,
            "skill_overlap_score": overlap_pct,
            "cosine_similarity_score": cosine_pct,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "reasons": reasons,
            "recommendations": recommendations,
            "match_level": "High" if final_match_pct >= 75 else ("Medium" if final_match_pct >= 50 else "Low")
        }

    def generate_skill_analysis_report(self, student_data: dict, all_jobs: list) -> dict:
        """
        Deep student profile skill analysis:
        - Total skills count
        - Strengths & proficiency breakdown
        - Category radar data
        - In-demand market alignment
        - Profile completion percentage
        - Readiness score
        """
        skills = student_data.get("skills", [])
        if skills and isinstance(skills[0], dict):
            skill_list = [s.get("skill_name") for s in skills]
            proficiencies = {s.get("skill_name"): s.get("proficiency", "Intermediate") for s in skills}
        else:
            skill_list = skills
            proficiencies = {s: "Intermediate" for s in skills}

        categories = {
            "Programming": ["Python", "Java", "C++", "C", "C#", "JavaScript", "TypeScript", "Go", "Rust", "PHP", "Ruby"],
            "Frontend": ["React", "HTML", "CSS", "Tailwind CSS", "Bootstrap", "Next.js", "Vue", "Angular", "Redux"],
            "Backend": ["Node.js", "Express", "Flask", "Django", "FastAPI", "Spring Boot", "REST APIs", "GraphQL"],
            "Database": ["SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Firebase", "SQLite"],
            "AI & Data": ["Machine Learning", "Deep Learning", "NLP", "Pandas", "NumPy", "Scikit-learn", "PyTorch", "TensorFlow"],
            "DevOps & Tools": ["Git", "Docker", "Kubernetes", "AWS", "Linux", "CI/CD", "Azure", "GCP"],
            "Core / Soft Skills": ["Problem Solving", "Data Structures", "Algorithms", "Communication", "Teamwork", "Agile"]
        }

        category_counts = {cat: 0 for cat in categories}
        category_skills = {cat: [] for cat in categories}

        for s in skill_list:
            norm_s = normalize_skill(s)
            matched_cat = False
            for cat, members in categories.items():
                if any(normalize_skill(m) == norm_s or norm_s in normalize_skill(m) for m in members):
                    category_counts[cat] += 1
                    category_skills[cat].append(s)
                    matched_cat = True
                    break
            if not matched_cat:
                category_counts["Programming"] += 1
                category_skills["Programming"].append(s)

        strengths = [s for s, prof in proficiencies.items() if prof in ["Advanced", "Intermediate"]]
        if not strengths and skill_list:
            strengths = skill_list[:4]

        # In-demand skills across all active jobs in market
        market_demand = {}
        for job in all_jobs:
            reqs = job.get_skills_list() if hasattr(job, "get_skills_list") else job.get("required_skills", [])
            for r in reqs:
                norm_r = normalize_skill(r)
                market_demand[norm_r] = market_demand.get(norm_r, 0) + 1

        student_norm_set = {normalize_skill(s) for s in skill_list}
        top_market_missing = []
        for norm_skill, freq in sorted(market_demand.items(), key=lambda x: x[1], reverse=True):
            if norm_skill not in student_norm_set:
                display_name = norm_skill.title()
                top_market_missing.append({
                    "skill": display_name,
                    "market_demand_count": freq,
                    "demand_level": "High" if freq >= 3 else "Medium"
                })
            if len(top_market_missing) >= 6:
                break

        completion_points = 0
        if student_data.get("full_name"): completion_points += 15
        if student_data.get("college_name"): completion_points += 15
        if student_data.get("degree") and student_data.get("branch"): completion_points += 15
        if len(skill_list) >= 4: completion_points += 20
        elif len(skill_list) > 0: completion_points += 10
        if len(student_data.get("projects", [])) > 0: completion_points += 15
        if len(student_data.get("certifications", [])) > 0: completion_points += 10
        if student_data.get("resume_filename"): completion_points += 10
        completion_percentage = min(100, completion_points)

        return {
            "total_skills": len(skill_list),
            "strengths": strengths,
            "category_radar": category_counts,
            "category_skills": category_skills,
            "top_market_missing": top_market_missing,
            "profile_completion": completion_percentage,
            "readiness_score": min(95, max(25, int(completion_percentage * 0.5 + len(strengths) * 6)))
        }

ai_engine = AIMatchingEngine()
