import sys
import os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))

import unittest
import json
from app import app, db
from models import Student, Admin, Job, StudentSkill
from ai_engine import ai_engine

class SkillBridgeAPITestCase(unittest.TestCase):
    def setUp(self):
        self.app = app
        self.client = self.app.test_client()
        self.app_context = self.app.app_context()
        self.app_context.push()

    def tearDown(self):
        self.app_context.pop()

    def test_01_health_check(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["status"], "healthy")
        self.assertEqual(data["app"], "SkillBridge AI")
        self.assertEqual(data["database_engine"], "MySQL")
        self.assertTrue(self.app.config["SQLALCHEMY_DATABASE_URI"].startswith("mysql"))
        self.assertNotIn("sqlite", self.app.config["SQLALCHEMY_DATABASE_URI"].lower())

    def test_02_demo_student_login(self):
        response = self.client.post("/api/auth/login", json={
            "email": "rahul.sharma@example.com",
            "password": "password123"
        })
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("token", data)
        self.assertEqual(data["user"]["full_name"], "Rahul Sharma")

    def test_03_admin_login(self):
        response = self.client.post("/api/auth/admin-login", json={
            "email": "admin@skillbridge.ai",
            "password": "admin123"
        })
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("token", data)
        self.assertEqual(data["admin"]["role"], "Super Administrator")

    def test_04_ai_matching_prompt_example(self):
        # Prompt Example:
        # Student skills: Python, Java, HTML, CSS, SQL, React
        # Job requirements: Python, SQL, Machine Learning, HTML, React
        student_data = {
            "skills": ["Python", "Java", "HTML", "CSS", "SQL", "React"],
            "degree": "B.Tech",
            "branch": "Computer Science",
            "career_interests": "Full Stack, AI",
            "projects": []
        }
        job_data = {
            "title": "Software Development Engineer (SDE) Intern",
            "company": "Amazon",
            "required_skills": ["Python", "SQL", "Machine Learning", "HTML", "React"],
            "department": "Core Platform Engineering",
            "description": "Building microservices with Python and React."
        }
        result = ai_engine.match_student_with_job(student_data, job_data)
        
        # Verify matched skills
        matched = set(s.lower() for s in result["matched_skills"])
        self.assertIn("python", matched)
        self.assertIn("sql", matched)
        self.assertIn("html", matched)
        self.assertIn("react", matched)
        
        # Verify missing skill is Machine Learning
        missing = set(s.lower() for s in result["missing_skills"])
        self.assertIn("machine learning", missing)
        self.assertEqual(len(missing), 1)

        # Match score must be reasonable (around 60%+)
        self.assertGreaterEqual(result["match_score"], 50.0)
        self.assertLessEqual(result["match_score"], 100.0)
        print("\n[AI Test Verified] Matched:", result["matched_skills"], "Missing:", result["missing_skills"], "Score:", result["match_score"], "%")

    def test_05_student_recommendations_endpoint(self):
        # Login first
        login_res = self.client.post("/api/auth/login", json={
            "email": "rahul.sharma@example.com",
            "password": "password123"
        })
        token = json.loads(login_res.data)["token"]

        rec_res = self.client.get("/api/ai/recommendations", headers={
            "Authorization": f"Bearer {token}"
        })
        self.assertEqual(rec_res.status_code, 200)
        data = json.loads(rec_res.data)
        self.assertGreater(data["total_recommendations"], 0)
        self.assertIsNotNone(data["best_match"])
        print("[API Test Verified] Recommendations count:", data["total_recommendations"])

    def test_06_admin_stats(self):
        login_res = self.client.post("/api/auth/admin-login", json={
            "email": "admin@skillbridge.ai",
            "password": "admin123"
        })
        token = json.loads(login_res.data)["token"]

        stats_res = self.client.get("/api/admin/stats", headers={
            "Authorization": f"Bearer {token}"
        })
        self.assertEqual(stats_res.status_code, 200)
        data = json.loads(stats_res.data)
        self.assertGreater(data["total_students"], 0)
        self.assertGreater(data["total_jobs"] + data["total_internships"], 0)
        print("[API Test Verified] Admin Stats: Total students:", data["total_students"], "Vacancies:", data["total_jobs"] + data["total_internships"])

if __name__ == "__main__":
    unittest.main()
